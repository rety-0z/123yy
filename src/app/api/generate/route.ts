import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Normalize name for email generation
function normalizeEmailName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

// Generate a random email from first and last name
function generateEmail(first: string, last: string, domains: string[]): string {
  const f = normalizeEmailName(first)
  const l = normalizeEmailName(last)
  const number = Math.floor(10 + Math.random() * 9999)
  const letters = String.fromCharCode(
    97 + Math.floor(Math.random() * 26),
    97 + Math.floor(Math.random() * 26)
  )

  const patterns = [
    f + l + number,
    f + '.' + l + number,
    f + '_' + l + number,
    f + l + letters,
    f + '.' + l,
    f + number + l,
    l + f + number,
    f + letters + l,
  ]

  const pattern = patterns[Math.floor(Math.random() * patterns.length)]
  const domain = domains[Math.floor(Math.random() * domains.length)]
  return `${pattern}@${domain}`
}

// Create pair key for duplicate checking
function createPairKey(first: string, last: string): string {
  return `${normalizeEmailName(first)}|${normalizeEmailName(last)}`
}

// Random item from array
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

export async function POST() {
  try {
    const supabase = await createClient()

    // Get name lists
    const { data: nameLists, error: nameError } = await supabase
      .from('name_lists')
      .select('*')
      .eq('id', 1)
      .single()

    if (nameError || !nameLists) {
      return NextResponse.json(
        { error: 'Failed to fetch name lists' },
        { status: 500 }
      )
    }

    // Type assertion for the data
    const firstNames = (nameLists.first_names as string[]).filter(Boolean)
    const lastNames = (nameLists.last_names as string[]).filter(Boolean)
    const selectedDomains = (nameLists.selected_domains as string[]).filter(Boolean)

    if (firstNames.length === 0 || lastNames.length === 0) {
      return NextResponse.json(
        { error: 'Both first and last names are required' },
        { status: 400 }
      )
    }

    if (selectedDomains.length === 0) {
      return NextResponse.json(
        { error: 'At least one email domain must be selected' },
        { status: 400 }
      )
    }

    // Get all used pairs
    const { data: usedPairs, error: pairsError } = await supabase
      .from('used_pairs')
      .select('pair_key')

    if (pairsError) {
      return NextResponse.json(
        { error: 'Failed to check used pairs' },
        { status: 500 }
      )
    }

    const usedPairKeys = new Set(
      (usedPairs || []).map((p: { pair_key: string }) => p.pair_key)
    )

    // Find available combinations
    const availableCombinations: Array<{ first: string; last: string; key: string }> = []
    
    for (const first of firstNames) {
      for (const last of lastNames) {
        const key = createPairKey(first, last)
        if (!usedPairKeys.has(key)) {
          availableCombinations.push({ first, last, key })
        }
      }
    }

    if (availableCombinations.length === 0) {
      return NextResponse.json(
        { error: 'No available combinations. All name pairs have been used.' },
        { status: 400 }
      )
    }

    // Select random combination
    const chosen = randomItem(availableCombinations)
    const email = generateEmail(chosen.first, chosen.last, selectedDomains)

    // Insert into history
    const { data: historyEntry, error: historyError } = await supabase
      .from('history')
      .insert({
        first_name: chosen.first,
        last_name: chosen.last,
        email,
      })
      .select()
      .single()

    if (historyError || !historyEntry) {
      return NextResponse.json(
        { error: 'Failed to save to history' },
        { status: 500 }
      )
    }

    // Insert used pair
    await supabase.from('used_pairs').insert({
      pair_key: chosen.key,
      history_id: (historyEntry as { id: string }).id,
    })

    return NextResponse.json(historyEntry)
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
