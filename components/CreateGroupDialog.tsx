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
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Loader2 } from "lucide-react"
import { createGroup } from "@/lib/groups"
import { useAuth } from "@/contexts/AuthContext"

interface CreateGroupDialogProps {
  onGroupCreated: () => void
}

export const CreateGroupDialog: React.FC<CreateGroupDialogProps> = ({ onGroupCreated }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    memberPhones: "",
  })
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError("")
    setLoading(true)

    try {
      if (!formData.name.trim()) {
        setError("Group name is required")
        return
      }

      // Parse phone numbers
      const phoneNumbers = formData.memberPhones
        .split(",")
        .map((phone) => phone.trim())
        .filter((phone) => phone.length > 0)

      await createGroup(formData.name, user.uid, phoneNumbers)

      // Reset form and close dialog
      setFormData({ name: "", memberPhones: "" })
      setOpen(false)
      onGroupCreated()
    } catch (error: any) {
      setError(error.message || "Failed to create group")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="fixed bottom-6 right-6 rounded-full h-14 w-14 shadow-lg">
          <Plus className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Group</DialogTitle>
          <DialogDescription>Create a group to start sharing expenses with your PG mates</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="groupName">Group Name</Label>
            <Input
              id="groupName"
              placeholder="e.g., PG Room 101"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="memberPhones">Member Phone Numbers</Label>
            <Textarea
              id="memberPhones"
              placeholder="Enter phone numbers separated by commas&#10;e.g., 9876543210, 9876543211"
              value={formData.memberPhones}
              onChange={(e) => setFormData({ ...formData, memberPhones: e.target.value })}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Members will be added automatically when they sign up with these phone numbers
            </p>
          </div>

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
                  Creating...
                </>
              ) : (
                "Create Group"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
