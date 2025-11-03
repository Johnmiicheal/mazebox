import { NextRequest, NextResponse } from 'next/server';

/**
 * Server-side API route for chat
 * Calls Lua API endpoint with server-side API key
 * Tools return structured data (coordinates) separately from chat text
 */
export async function POST(request: NextRequest) {
  try {
    const { query, userLocation } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required', success: false },
        { status: 400 }
      );
    }

    const LUA_API_KEY = process.env.LUA_API_KEY;
    const LUA_AGENT_ID = process.env.LUA_AGENT_ID || 'baseAgent_agent_1761745328540_jctn469hl';
    const LUA_API_URL = process.env.LUA_API_URL || 'https://api.heylua.ai';

    if (!LUA_API_KEY) {
      return NextResponse.json(
        { error: 'LUA_API_KEY not configured', success: false },
        { status: 500 }
      );
    }

    // Build runtime context with user location
    const runtimeContext = userLocation
      ? `userLocation: { lat: ${userLocation.lat}, lng: ${userLocation.lng} }`
      : '';

    // Call Lua API endpoint
    const response = await fetch(`${LUA_API_URL}/chat/generate/${LUA_AGENT_ID}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LUA_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ type: 'text', text: query }],
        runtimeContext,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Agent API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Extract tool results from API response
    const toolResults = data.toolCalls?.map((call: any) => call.result) || [];

    return NextResponse.json({ 
      text: data.text || data.message || '',
      toolResults,
      success: true 
    });

  } catch (error: any) {
    console.error('❌ Agent API error:', error);
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to generate response',
        success: false 
      },
      { status: 500 }
    );
  }
}

