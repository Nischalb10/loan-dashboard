import { supabase } from "@/lib/supabase";
import { ProductCard } from "@/components/ui/product-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 0;  

export default async function Dashboard() {
  const userProfile = { income: 60000, creditScore: 720 };

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .lte('min_credit_score', userProfile.creditScore) 
    .lte('min_income', userProfile.income)
    .order('rate_apr', { ascending: true }) 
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
            isBestMatch={index === 0} 
          />
        ))}
      </div>
    </main>
  );
}