"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DEFAULT_PROFILE } from "@/lib/constants";
import { UserProfile } from "@/lib/types";
import { Card, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";

const profileSchema = z.object({
  weightKg: z.coerce.number().min(30).max(200),
  heightCm: z
    .union([z.coerce.number().min(120).max(220), z.literal(""), z.undefined()])
    .optional(),
  sexAtBirth: z.enum(["female", "male", "intersex", "prefer_not"])
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileCardProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

export const ProfileCard = ({ profile, onSave }: ProfileCardProps) => {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      weightKg: profile.weightKg,
      heightCm: profile.heightCm,
      sexAtBirth: profile.sexAtBirth
    }
  });

  useEffect(() => {
    // Check if external profile changed and is different from current form values
    const currentValues = form.getValues();
    
    // Compare as strings/numbers to avoid type mismatches
    const weightChanged = Number(profile.weightKg) !== Number(currentValues.weightKg);
    const heightChanged = (profile.heightCm || "") !== (currentValues.heightCm || ""); 
    const sexChanged = profile.sexAtBirth !== currentValues.sexAtBirth;

    // Only reset if there is a meaningful difference from what is currently in the form
    if (weightChanged || heightChanged || sexChanged) {
      form.reset({
        weightKg: profile.weightKg,
        heightCm: profile.heightCm,
        sexAtBirth: profile.sexAtBirth
      });
    }
  }, [form, profile.weightKg, profile.heightCm, profile.sexAtBirth]); // Specific dependencies instead of full profile object

  const handleBlur = () => {
    const values = form.getValues();
    if (!values.weightKg || Number(values.weightKg) < 30 || Number(values.weightKg) > 200) return;

    const newProfile: UserProfile = {
      ...DEFAULT_PROFILE,
      ...profile,
      weightKg: Number(values.weightKg),
      sexAtBirth: values.sexAtBirth as "female" | "male" | "intersex" | "prefer_not",
      heightCm:
        values.heightCm === "" || values.heightCm === undefined || values.heightCm === null
          ? undefined
          : Number(values.heightCm)
    };

    if (
      newProfile.weightKg !== profile.weightKg ||
      (newProfile.heightCm ?? "") !== (profile.heightCm ?? "") ||
      newProfile.sexAtBirth !== profile.sexAtBirth
    ) {
      onSave(newProfile);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div>
        <CardTitle>Profil</CardTitle>
        <CardDescription>
          
        </CardDescription>
        </div>
      </CardHeader>
      <form className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="weight">Gewicht (kg)</Label>
          <Input
            id="weight"
            type="number"
            step="0.1"
            {...form.register("weightKg", { valueAsNumber: true, onBlur: handleBlur })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="height">Größe (cm)</Label>
          <Input
            id="height"
            type="number"
            step="1"
            placeholder="optional"
            {...form.register("heightCm", { onBlur: handleBlur })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sex">Gschlecht</Label>
          <Select 
            id="sex" 
            {...form.register("sexAtBirth", {
                onChange: (e) => {
                    const val = e.target.value;
                    const newProfile = {
                        ...DEFAULT_PROFILE,
                        ...profile,
                        sexAtBirth: val as any
                    };
                    if (newProfile.sexAtBirth !== profile.sexAtBirth) {
                        onSave(newProfile);
                    }
                }
            })}
          >
            <option value="female">Weiblich</option>
            <option value="male">Männlich</option>
          </Select>
        </div>
      </form>
    </Card>
  );
};

