// "use client"

// import type React from "react"
// import { useState } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import { Progress } from "@/components/ui/progress"
// import { useAuth } from "@/contexts/AuthContext"
// import { markExpensePaid } from "@/lib/expenses"
// import type { Expense } from "@/lib/groups"
// import { CheckCircle, DollarSign, Users, Loader2 } from "lucide-react"
// import { useToast } from "@/hooks/use-toast"

// interface ExpenseCardProps {
//   expense: Expense
//   memberNames: Record<string, string>
//   onExpenseUpdated: () => void
// }

// export const ExpenseCard: React.FC<ExpenseCardProps> = ({ expense, memberNames, onExpenseUpdated }) => {
//   const [loading, setLoading] = useState(false)
//   const { user } = useAuth()
//   const { toast } = useToast()

//   const paidCount = Object.values(expense.status).filter((status) => status === "paid").length
//   const totalCount = expense.sharedWith.length
//   const progressPercentage = (paidCount / totalCount) * 100
//   const isCompleted = paidCount === totalCount

//   const userHasPaid = user ? expense.status[user.uid] === "paid" : true
//   const userOwesAmount = user ? expense.splitAmounts[user.uid] || 0 : 0

//   const getCategoryLabel = (category?: string) => {
//     const categories: Record<string, string> = {
//       general: "General",
//       groceries: "Groceries",
//       utilities: "Utilities",
//       rent: "Rent",
//       food: "Food & Dining",
//       transport: "Transport",
//       entertainment: "Entertainment",
//       household: "Household Items",
//       other: "Other",
//     }
//     return categories[category || "general"] || "General"
//   }

//   const handleMarkPaid = async () => {
//     if (!user) return

//     setLoading(true)
//     try {
//       await markExpensePaid(expense.id, user.uid)
//       toast({
//         title: "Payment marked!",
//         description: "Your payment has been recorded successfully.",
//       })
//       onExpenseUpdated()
//     } catch (error) {
//       toast({
//         title: "Error",
//         description: "Failed to mark payment. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <Card className={`${isCompleted ? "bg-muted/30" : ""}`}>
//       <CardHeader className="pb-3">
//         <div className="flex items-start justify-between">
//           <div className="flex-1">
//             <CardTitle className="text-lg font-semibold text-balance">{expense.title}</CardTitle>
//             <div className="flex items-center gap-2 mt-1">
//               <Badge variant="outline" className="text-xs">
//                 {getCategoryLabel(expense.category)}
//               </Badge>
//               {isCompleted && (
//                 <Badge variant="secondary" className="text-xs">
//                   <CheckCircle className="h-3 w-3 mr-1" />
//                   Completed
//                 </Badge>
//               )}
//             </div>
//           </div>
//         </div>
//       </CardHeader>
//       <CardContent className="space-y-4">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <DollarSign className="h-4 w-4 text-primary" />
//             <span className="font-semibold text-lg">₹{expense.amount.toFixed(2)}</span>
//           </div>
//           <div className="text-sm text-muted-foreground">
//             Paid by <span className="font-medium">{memberNames[expense.paidBy] || "Unknown"}</span>
//           </div>
//         </div>

//         <div className="space-y-2">
//           <div className="flex items-center justify-between text-sm">
//             <div className="flex items-center gap-2">
//               <Users className="h-4 w-4" />
//               <span>
//                 {paidCount} of {totalCount} paid
//               </span>
//             </div>
//             <span className="text-muted-foreground">{progressPercentage.toFixed(0)}%</span>
//           </div>
//           <Progress value={progressPercentage} className="h-2" />
//         </div>

//         {!isCompleted && user && expense.sharedWith.includes(user.uid) && (
//           <div className="pt-2 border-t">
//             {userHasPaid ? (
//               <div className="flex items-center gap-2 text-sm text-green-600">
//                 <CheckCircle className="h-4 w-4" />
//                 <span>You've paid ₹{userOwesAmount.toFixed(2)}</span>
//               </div>
//             ) : (
//               <div className="flex items-center justify-between">
//                 <div className="text-sm">
//                   <span className="text-muted-foreground">You owe: </span>
//                   <span className="font-semibold">₹{userOwesAmount.toFixed(2)}</span>
//                 </div>
//                 <Button size="sm" onClick={handleMarkPaid} disabled={loading}>
//                   {loading ? (
//                     <>
//                       <Loader2 className="mr-2 h-3 w-3 animate-spin" />
//                       Marking...
//                     </>
//                   ) : (
//                     "Mark Paid"
//                   )}
//                 </Button>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Show split details */}
//         <div className="text-xs text-muted-foreground">
//           <details className="cursor-pointer">
//             <summary className="hover:text-foreground">View split details</summary>
//             <div className="mt-2 space-y-1">
//               {expense.sharedWith.map((uid) => (
//                 <div key={uid} className="flex justify-between">
//                   <span>{memberNames[uid] || "Unknown"}</span>
//                   <span className="flex items-center gap-1">
//                     ₹{expense.splitAmounts[uid]?.toFixed(2) || "0.00"}
//                     {expense.status[uid] === "paid" && <CheckCircle className="h-3 w-3 text-green-600" />}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </details>
//         </div>
//       </CardContent>
//     </Card>
//   )
// }
"use client";

import type React from "react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { markExpensePaid } from "@/lib/expenses";
import { openUpiPayment } from "@/lib/payments";
import type { Expense } from "@/lib/groups";
import {
  CheckCircle,
  DollarSign,
  Users,
  Loader2,
  Smartphone,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExpenseCardProps {
  expense: Expense;
  memberNames: Record<string, string>;
  memberProfiles: Record<string, any>;
  onExpenseUpdated: () => void;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expense,
  memberNames,
  memberProfiles,
  onExpenseUpdated,
}) => {
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const paidCount = Object.values(expense.status).filter(
    (status) => status === "paid"
  ).length;
  const totalCount = expense.sharedWith.length;
  const progressPercentage = (paidCount / totalCount) * 100;
  const isCompleted = paidCount === totalCount;

  const userHasPaid = user ? expense.status[user.uid] === "paid" : true;
  const userOwesAmount = user ? expense.splitAmounts[user.uid] || 0 : 0;

  // Get the person who paid for this expense
  const paidByProfile = memberProfiles[expense.paidBy];
  const canPayViaUpi = paidByProfile?.upiId && !userHasPaid;

  const getCategoryLabel = (category?: string) => {
    const categories: Record<string, string> = {
      general: "General",
      groceries: "Groceries",
      utilities: "Utilities",
      rent: "Rent",
      food: "Food & Dining",
      transport: "Transport",
      entertainment: "Entertainment",
      household: "Household Items",
      other: "Other",
    };
    return categories[category || "general"] || "General";
  };

  const handleMarkPaid = async () => {
    if (!user) return;

    setLoading(true);
    try {
      await markExpensePaid(expense.id, user.uid);
      toast({
        title: "Payment marked!",
        description: "Your payment has been recorded successfully.",
      });
      onExpenseUpdated();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpiPayment = async () => {
    if (!paidByProfile?.upiId || !user) return;

    setPaymentLoading(true);
    try {
      const paymentRequest = {
        recipientUpiId: paidByProfile.upiId,
        recipientName: memberNames[expense.paidBy] || "Unknown",
        amount: userOwesAmount,
        note: `Payment for: ${expense.title} - Khaata App`,
      };

      openUpiPayment(paymentRequest);

      toast({
        title: "UPI Payment Initiated",
        description:
          "Complete the payment in your UPI app, then mark as paid here.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to open UPI payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <Card className={`${isCompleted ? "bg-muted/30" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-balance">
              {expense.title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {getCategoryLabel(expense.category)}
              </Badge>
              {isCompleted && (
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            <span className="font-semibold text-lg">
              ₹{expense.amount.toFixed(2)}
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            Paid by{" "}
            <span className="font-medium">
              {memberNames[expense.paidBy] || "Unknown"}
            </span>
            {paidByProfile?.upiId && (
              <div className="text-xs text-primary mt-1">
                UPI: {paidByProfile.upiId}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>
                {paidCount} of {totalCount} paid
              </span>
            </div>
            <span className="text-muted-foreground">
              {progressPercentage.toFixed(0)}%
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {!isCompleted && user && expense.sharedWith.includes(user.uid) && (
          <div className="pt-2 border-t">
            {userHasPaid ? (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span>You've paid ₹{userOwesAmount.toFixed(2)}</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="text-muted-foreground">You owe: </span>
                    <span className="font-semibold">
                      ₹{userOwesAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {canPayViaUpi && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={handleUpiPayment}
                      disabled={paymentLoading}
                      className="flex-1"
                    >
                      {paymentLoading ? (
                        <>
                          <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                          Opening...
                        </>
                      ) : (
                        <>
                          <Smartphone className="mr-2 h-3 w-3" />
                          Pay via UPI
                        </>
                      )}
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant={canPayViaUpi ? "outline" : "default"}
                    onClick={handleMarkPaid}
                    disabled={loading}
                    className={canPayViaUpi ? "" : "flex-1"}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                        Marking...
                      </>
                    ) : (
                      "Mark Paid"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Show split details */}
        <div className="text-xs text-muted-foreground">
          <details className="cursor-pointer">
            <summary className="hover:text-foreground">
              View split details
            </summary>
            <div className="mt-2 space-y-1">
              {expense.sharedWith.map((uid) => (
                <div key={uid} className="flex justify-between">
                  <span>{memberNames[uid] || "Unknown"}</span>
                  <span className="flex items-center gap-1">
                    ₹{expense.splitAmounts[uid]?.toFixed(2) || "0.00"}
                    {expense.status[uid] === "paid" && (
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </details>
        </div>
      </CardContent>
    </Card>
  );
};
