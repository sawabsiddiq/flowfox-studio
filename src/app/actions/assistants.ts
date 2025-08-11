
'use server';

import type { SettingsData } from './settings';
import { db } from '@/lib/firebase-admin';

export async function allocateFunds(userId: string, assistantId: string, amount: number): Promise<void> {
  if (!userId) {
    throw new Error("User is not authenticated.");
  }
  if (!assistantId || amount <= 0) {
    throw new Error("Invalid assistant ID or amount.");
  }

  const settingsRef = db.collection('settings').doc(userId);

  try {
    const docSnap = await settingsRef.get();
    if (!docSnap.exists) {
      throw new Error("Settings document not found for user.");
    }

    const settings = docSnap.data() as SettingsData;
    const assistants = settings.assistants || [];
    
    const assistantIndex = assistants.findIndex(a => a.id === assistantId);

    if (assistantIndex === -1) {
        throw new Error("Assistant not found.");
    }

    const updatedAssistants = [
        ...assistants.slice(0, assistantIndex),
        { ...assistants[assistantIndex], balance: assistants[assistantIndex].balance + amount },
        ...assistants.slice(assistantIndex + 1)
    ];

    await settingsRef.update({
        assistants: updatedAssistants
    });

  } catch (error) {
    console.error("Error allocating funds: ", error);
    throw new Error("Could not allocate funds.");
  }
}
