import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AVAILABLE_DOMAINS } from '@/types/database'

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('name_lists')
      .select('*')
      .eq('id', 1)
      .single()

    if (error) {
      // If no row exists, create one
      if (error.code === 'PGRST116') {
        const { data: newData, error: insertError } = await supabase
          .from('name_lists')
          .insert({ 
            id: 1, 
            first_names: [], 
            last_names: [],
            selected_domains: [...AVAILABLE_DOMAINS]
          })
          .select()
          .single()

        if (insertError) {
          return NextResponse.json(
            { error: 'Failed to create name lists' },
            { status: 500 }
          )
        }

        return NextResponse.json(newData)
      }

      return NextResponse.json(
        { error: 'Failed to fetch name lists' },
        { status: 500 }
      )
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    
    const { first_names, last_names, selected_domains } = body

    // Build update object with only provided fields
    const updateData: Record<string, unknown> = {
      id: 1,
      updated_at: new Date().toISOString(),
    }
    
    if (Array.isArray(first_names)) {
      updateData.first_names = first_names
    }
    
    if (Array.isArray(last_names)) {
      updateData.last_names = last_names
    }
    
    if (Array.isArray(selected_domains)) {
      updateData.selected_domains = selected_domains
    }

    const { data, error } = await supabase
      .from('name_lists')
      .upsert(updateData)
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update name lists' },
        { status: 500 }
      )
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
