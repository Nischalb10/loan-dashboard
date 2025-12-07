import { supabase } from "@/lib/supabase";
import { ProductCard } from "@/components/ui/product-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 0; // Disable cache for demo

export default async function Dashboard() {
  // Mock User Data for Personalization
  const userProfile = { income: 60000, creditScore: 720 };

  // Fetch logic for "Top 5" [cite: 9]
  // In a real app, use a complex query. Here we filter by eligibility.
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .lte('min_credit_score', userProfile.creditScore) // User must qualify
    .lte('min_income', userProfile.income)
    .order('rate_apr', { ascending: true }) // Sort by best rate
    .limit(5);

  return (
    <main className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back!</h1>
          <p className="text-muted-foreground">Here are your top loan matches based on your profile.</p>
        </div>
        <Link href="/products">
          <Button className="cursor-pointer">View All Products</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products?.map((product, index) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            isBestMatch={index === 0} // [cite: 10]
          />
        ))}
      </div>
    </main>
  );
}