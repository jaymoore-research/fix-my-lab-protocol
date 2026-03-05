"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/Alert";

export function PremiumTeaser() {
  const [notified, setNotified] = useState(false);

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start gap-4">
        <div className="rounded-lg bg-purple-100 p-3">
          <Lock className="h-6 w-6 text-purple-600" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Ask the Manufacturer
            </h3>
            <Badge variant="premium">Coming Soon</Badge>
          </div>
          <p className="text-sm text-gray-600">
            Get direct answers from reagent manufacturers about compatibility,
            optimal conditions, and troubleshooting for the specific products in
            your protocol.
          </p>
          {notified ? (
            <Alert variant="success">
              You will be notified when this feature launches.
            </Alert>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setNotified(true)}
            >
              Notify Me
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
