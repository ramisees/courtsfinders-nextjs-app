import { NextRequest, NextResponse } from 'next/server'

// Simple in-memory storage for demo (use a database in production)
const subscribers: { email: string; subscribedAt: Date }[] = []

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    // Validate email
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    // Check if already subscribed
    const existingSubscriber = subscribers.find(sub => sub.email === email)
    if (existingSubscriber) {
      return NextResponse.json({
        message: 'Already subscribed',
        email
      })
    }

    // Add to subscribers
    subscribers.push({
      email,
      subscribedAt: new Date()
    })

    console.log('📧 New newsletter subscriber:', email)
    console.log('📊 Total subscribers:', subscribers.length)

    // TODO: In production, integrate with:
    // - Mailchimp API: https://mailchimp.com/developer/
    // - SendGrid: https://sendgrid.com/
    // - ConvertKit: https://convertkit.com/
    // - Or save to database

    return NextResponse.json({
      success: true,
      message: 'Successfully subscribed to newsletter!',
      email
    })

  } catch (error) {
    console.error('Newsletter subscription error:', error)
    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    )
  }
}

// Get all subscribers (for testing - remove in production)
export async function GET() {
  return NextResponse.json({
    subscribers: subscribers.map(sub => ({
      email: sub.email,
      subscribedAt: sub.subscribedAt
    })),
    total: subscribers.length
  })
}
