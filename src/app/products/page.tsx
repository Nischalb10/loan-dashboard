'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ProductCard } from '@/components/ui/product-card';
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Product } from '@/lib/types';


export default function AllProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [maxApr, setMaxApr] = useState(20);
  
  // NEW FILTERS
  const [income, setIncome] = useState(50000); // Default user income
  const [creditScore, setCreditScore] = useState(700); // Default user score

  useEffect(() => {
    const fetchProducts = async () => {
      let query = supabase.from('products').select('*');
      
      // 1. Text Search
      if (search) query = query.ilike('bank', `%${search}%`);
      
      // 2. APR Filter
      query = query.lte('rate_apr', maxApr);

      // 3. Eligibility Filters
      // Show loans where the REQUIRED income is <= User's Income
      query = query.lte('min_income', income);
      
      // Show loans where the REQUIRED score is <= User's Score
      query = query.lte('min_credit_score', creditScore);

      const { data } = await query;
      if (data) setProducts(data);
    };
    fetchProducts();
  }, [search, maxApr, income, creditScore]);

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">All Loan Products</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-72 space-y-8 p-6 border rounded-lg h-fit bg-slate-50">
          
          <div className="space-y-2">
            <Label>Search Bank</Label>
            <Input 
              placeholder="HDFC, SBI..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Max APR</Label>
              <span className="text-sm text-muted-foreground">{maxApr}%</span>
            </div>
            <Slider 
              defaultValue={[20]} max={20} step={0.5} 
              onValueChange={(val) => setMaxApr(val[0])} 
            />
          </div>

          {/* NEW: Income Filter */}
          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Your Monthly Income</Label>
              <span className="text-sm text-muted-foreground">₹{income/1000}k</span>
            </div>
            <Slider 
              defaultValue={[50000]} max={200000} step={5000} 
              onValueChange={(val) => setIncome(val[0])} 
            />
            <p className="text-xs text-gray-500">
              Showing loans requiring ≤ ₹{income}
            </p>
          </div>

          {/* NEW: Credit Score Filter */}
          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Your Credit Score</Label>
              <span className="text-sm text-muted-foreground">{creditScore}</span>
            </div>
            <Slider 
              defaultValue={[700]} max={900} min={300} step={10} 
              onValueChange={(val) => setCreditScore(val[0])} 
            />
            <p className="text-xs text-gray-500">
              Showing loans requiring ≤ {creditScore} score
            </p>
          </div>

        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <p className="mb-4 text-gray-500">{products.length} products found matching your profile</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
}