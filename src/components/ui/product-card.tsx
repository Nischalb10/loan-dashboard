import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/lib/types";
import { ChatSheet } from "./chat-sheet";

// Dynamic Badge Logic [cite: 108]
const getBadges = (p: Product) => {
  const badges = [];
  if (p.rate_apr < 9) badges.push({ text: "Low APR", color: "bg-green-100 text-green-800" });
  if (p.prepayment_allowed) badges.push({ text: "No Prepayment Fee", color: "bg-blue-100 text-blue-800" });
  if (p.disbursal_speed === 'fast') badges.push({ text: "Fast Disbursal", color: "bg-yellow-100 text-yellow-800" });
  if (p.min_credit_score < 700) badges.push({ text: "Low Credit OK", color: "bg-purple-100 text-purple-800" });
  return badges;
};

export function ProductCard({ product, isBestMatch }: { product: Product, isBestMatch?: boolean }) {
  const badges = getBadges(product);

  return (
    <Card className={`flex flex-col h-full ${isBestMatch ? 'border-2 border-yellow-500 shadow-xl' : ''}`}>
      <CardHeader>
        {isBestMatch && <Badge className="w-fit bg-yellow-500 hover:bg-yellow-600 mb-2">🏆 Best Match</Badge>}
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-muted-foreground">{product.bank}</p>
            <CardTitle className="text-xl">{product.name}</CardTitle>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-blue-600">{product.rate_apr}%</span>
            <p className="text-xs text-muted-foreground">APR</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div className="flex flex-wrap gap-2">
          {badges.map((b, i) => (
            <Badge key={i} variant="secondary" className={b.color}>{b.text}</Badge>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm mt-4">
          <div>
            <p className="text-gray-500">Min Income</p>
            <p className="font-medium">₹{product.min_income.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-gray-500">Credit Score</p>
            <p className="font-medium">{product.min_credit_score}+</p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <ChatSheet product={product} />
      </CardFooter>
    </Card>
  );
}