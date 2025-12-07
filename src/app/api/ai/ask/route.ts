import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { supabase } from '@/lib/supabase';
import { currentUser } from "@clerk/nextjs/server";

export const maxDuration = 30;

// FALLBACK DATA: Used if Supabase connection times out
const FALLBACK_PRODUCT = {
  name: "Demo Loan Product (Offline Mode)",
  bank: "Demo Bank",
  type: "personal",
  rate_apr: 10.5,
  min_income: 25000,
  min_credit_score: 700,
  summary: "This is a standard personal loan with flexible repayment options. (Note: Database is currently unreachable, using offline data).",
  faq: []
};

export async function POST(req: Request) {
  try {
    // 1. Get Clerk User
    const clerkUser = await currentUser();
    
    // 2. Parse Request
    const { messages, productId } = await req.json();
    const lastMessage = messages[messages.length - 1]; // This is the user's current message

    let product = null;
    
    // 3. Attempt Database Connection (With Timeout Handling)
    try {
      if (clerkUser) {
        // A. Sync User
        await supabase.from("users").upsert({
          id: clerkUser.id,
          email: clerkUser.emailAddresses[0].emailAddress,
          display_name: clerkUser.firstName || "User",
        });

        // B. SAVE USER MESSAGE (Missing in previous version)
        // We do this immediately so it appears in history even if generation fails
        await supabase.from('ai_chat_messages').insert({
          user_id: clerkUser.id,
          product_id: productId,
          role: 'user',
          content: lastMessage.content
        });
      }

      // C. Fetch Product
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (!error && data) {
        product = data;
      }
    } catch (dbError) {
      console.error("Supabase Connection Timeout/Error:", dbError);
    }

    // 4. Use Fallback if DB failed
    if (!product) {
      product = FALLBACK_PRODUCT;
    }

    // 5. Generate AI Context
    const context = `
      Product: ${product.name} by ${product.bank}
      Details: ${product.summary}
      APR: ${product.rate_apr}%
      Min Income: ${product.min_income}
      Credit Score: ${product.min_credit_score}
      Type: ${product.type}
    `;

    // 6. Stream AI Response using Groq
    const result = await streamText({
      model: groq('llama-3.3-70b-versatile'), 
      system: `You are a helpful loan assistant. Answer based strictly on: ${context}. Keep your answers concise and helpful.`,
      messages,
      onFinish: async ({ text }) => {
        // 7. Save AI Response
        if (clerkUser) {
          supabase.from('ai_chat_messages').insert({
            user_id: clerkUser.id,
            product_id: productId,
            role: 'assistant',
            content: text,
          }).then(() => {});
        }
      },
    });

    return result.toTextStreamResponse();

  } catch (error: any) {
    console.error("API Fatal Error:", error);
    
    if (error?.status === 429 || error?.message?.includes('429')) {
       return new Response(JSON.stringify({ 
         error: "Too Many Requests. Please wait a moment." 
       }), { status: 429 });
    }

    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}