import { NextResponse } from 'next/server';

export async function GET() {
  // Check if the environment variable exists
  const hasServiceAccount = !!process.env.SERVICE_ACCOUNT_JSON;
  
  // Try to parse it if it exists
  let parseError = null;
  let parsedData = null;
  
  if (hasServiceAccount && process.env.SERVICE_ACCOUNT_JSON) {
    try {
      parsedData = JSON.parse(process.env.SERVICE_ACCOUNT_JSON);
    } catch (error) {
      parseError = (error as Error).message;
    }
  }
  
  return NextResponse.json({
    hasServiceAccount,
    parseError,
    project_id: parsedData?.project_id || null,
    client_email: parsedData?.client_email || null,
  });
}