"use client"

import type React from "react"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus, Loader2 } from "lucide-react"
import { createExpense } from "@/lib/expenses"
import type { Group } from "@/lib/groups"

interface AddExpenseDialogProps {
  group: Group
  memberNames: Record<string, string>
  onExpenseAdded: () => void
}

export const AddExpenseDialog: React.FC<AddExpenseDialogProps> = ({ group, memberNames, onExpenseAdded }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    paidBy: "",
    sharedWith: [] as string[],
    splitType: "equal" as "equal" | "custom",
    category: "general",
    customSplitAmounts: {} as Record<string, string>,
  })

  const expenseCategories = [
    { value: "general", label: "General" },
    { value: "groceries", label: "Groceries" },
    { value: "utilities", label: "Utilities" },
    { value: "rent", label: "Rent" },
    { value: "food", label: "Food & Dining" },
    { value: "transport", label: "Transport" },
    { value: "entertainment", label: "Entertainment" },
    { value: "household", label: "Household Items" },
    { value: "other", label: "Other" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!formData.title.trim()) {
      setError("Title is required")
      return
    }

    const amount = Number.parseFloat(formData.amount)
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount")
      return
    }

    if (!formData.paidBy) {
      setError("Please select who paid")
      return
    }

    if (formData.sharedWith.length === 0) {
      setError("Please select at least one person to share with")
      return
    }

    let customSplitAmounts: Record<string, number> | undefined
    if (formData.splitType === "custom") {
      customSplitAmounts = {}
      let totalCustomAmount = 0

      for (const memberId of formData.sharedWith) {
        const customAmount = Number.parseFloat(formData.customSplitAmounts[memberId] || "0")
        if (isNaN(customAmount) || customAmount <= 0) {
          setError(`Please enter a valid amount for ${memberNames[memberId]}`)
          return
        }
        customSplitAmounts[memberId] = customAmount
        totalCustomAmount += customAmount
      }

      if (Math.abs(totalCustomAmount - amount) > 0.01) {
        setError(
          `Custom split amounts (₹${totalCustomAmount.toFixed(2)}) must equal total amount (₹${amount.toFixed(2)})`,
        )
        return
      }
    }

    setLoading(true)

    try {
      await createExpense(
        group.id,
        formData.title,
        amount,
        formData.paidBy,
        formData.sharedWith,
        formData.splitType,
        customSplitAmounts,
        formData.category,
      )

      // Reset form and close dialog
      setFormData({
        title: "",
        amount: "",
        paidBy: "",
        sharedWith: [],
        splitType: "equal",
        category: "general",
        customSplitAmounts: {},
      })
      setOpen(false)
      onExpenseAdded()
    } catch (error: any) {
      setError(error.message || "Failed to add expense")
    } finally {
      setLoading(false)
    }
  }

  const handleMemberToggle = (memberId: string, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        sharedWith: [...formData.sharedWith, memberId],
      })
    } else {
      setFormData({
        ...formData,
        sharedWith: formData.sharedWith.filter((id) => id !== memberId),
        customSplitAmounts: {
          ...formData.customSplitAmounts,
          [memberId]: "",
        },
      })
    }
  }

  const selectAllMembers = () => {
    setFormData({
      ...formData,
      sharedWith: [...group.members],
    })
  }

  const clearAllMembers = () => {
    setFormData({
      ...formData,
      sharedWith: [],
      customSplitAmounts: {},
    })
  }

  const handleCustomAmountChange = (memberId: string, value: string) => {
    setFormData({
      ...formData,
      customSplitAmounts: {
        ...formData.customSplitAmounts,
        [memberId]: value,
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="fixed bottom-6 right-6 rounded-full h-14 w-14 shadow-lg">
          <Plus className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Expense</DialogTitle>
          <DialogDescription>Add an expense to split with group members</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Expense Title</Label>
            <Input
              id="title"
              placeholder="e.g., Groceries, Electricity Bill"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {expenseCategories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paidBy">Paid By</Label>
            <Select value={formData.paidBy} onValueChange={(value) => setFormData({ ...formData, paidBy: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {group.members.map((memberId) => (
                  <SelectItem key={memberId} value={memberId}>
                    {memberNames[memberId] || "Unknown"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Shared With</Label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={selectAllMembers}>
                  All
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={clearAllMembers}>
                  None
                </Button>
              </div>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {group.members.map((memberId) => (
                <div key={memberId} className="flex items-center space-x-2">
                  <Checkbox
                    id={memberId}
                    checked={formData.sharedWith.includes(memberId)}
                    onCheckedChange={(checked) => handleMemberToggle(memberId, checked as boolean)}
                  />
                  <Label htmlFor={memberId} className="text-sm font-normal cursor-pointer">
                    {memberNames[memberId] || "Unknown"}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {formData.sharedWith.length > 0 && (
            <div className="space-y-3">
              <Label>Split Type</Label>
              <RadioGroup
                value={formData.splitType}
                onValueChange={(value) => setFormData({ ...formData, splitType: value as "equal" | "custom" })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="equal" id="equal" />
                  <Label htmlFor="equal" className="text-sm font-normal cursor-pointer">
                    Split equally (₹
                    {formData.amount
                      ? (Number.parseFloat(formData.amount) / formData.sharedWith.length).toFixed(2)
                      : "0.00"}{" "}
                    each)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="custom" />
                  <Label htmlFor="custom" className="text-sm font-normal cursor-pointer">
                    Custom amounts
                  </Label>
                </div>
              </RadioGroup>

              {formData.splitType === "custom" && (
                <div className="space-y-2 pl-6">
                  <Label className="text-sm text-muted-foreground">Enter amount for each member:</Label>
                  {formData.sharedWith.map((memberId) => (
                    <div key={memberId} className="flex items-center gap-2">
                      <Label className="text-sm min-w-0 flex-1">{memberNames[memberId] || "Unknown"}</Label>
                      <div className="flex items-center gap-1">
                        <span className="text-sm">₹</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.customSplitAmounts[memberId] || ""}
                          onChange={(e) => handleCustomAmountChange(memberId, e.target.value)}
                          className="w-20 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                  <div className="text-xs text-muted-foreground">
                    Total: ₹
                    {Object.values(formData.customSplitAmounts)
                      .reduce((sum, val) => sum + (Number.parseFloat(val) || 0), 0)
                      .toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Expense"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
