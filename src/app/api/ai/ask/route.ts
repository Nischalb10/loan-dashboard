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
    const clerkUser = await currentUser();
    
    const { messages, productId } = await req.json();
    const lastMessage = messages[messages.length - 1]; // This is the user's current message

    let product = null;
    
    try {
      if (clerkUser) {
        await supabase.from("users").upsert({
          id: clerkUser.id,
          email: clerkUser.emailAddresses[0].emailAddress,
          display_name: clerkUser.firstName || "User",
        });

        await supabase.from('ai_chat_messages').insert({
          user_id: clerkUser.id,
          product_id: productId,
          role: 'user',
          content: lastMessage.content
        });
      }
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

    if (!product) {
      product = FALLBACK_PRODUCT;
    }

    const context = `
      Product: ${product.name} by ${product.bank}
      Details: ${product.summary}
      APR: ${product.rate_apr}%
      Min Income: ${product.min_income}
      Credit Score: ${product.min_credit_score}
      Type: ${product.type}
    `;

    const result = await streamText({
      model: groq('llama-3.3-70b-versatile'), 
      system: `You are a helpful loan assistant. Answer based strictly on: ${context}. Keep your answers concise and helpful.`,
      messages,
      onFinish: async ({ text }) => {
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