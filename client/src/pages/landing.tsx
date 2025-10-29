import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, MessageSquare, TrendingUp, Users, Zap, Award, Check, ChevronDown } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
              <Mic className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">SpeakWise AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md" data-testid="link-features">Features</a>
            <a href="#pricing" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md" data-testid="link-pricing">Pricing</a>
            <a href="#faq" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md" data-testid="link-faq">FAQ</a>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild data-testid="button-login">
              <a href="/api/login">Log In</a>
            </Button>
            <Button asChild data-testid="button-start-free">
              <a href="/api/login">Start Free</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 md:py-32 lg:py-40">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--gradient-from))] via-[hsl(var(--gradient-via))] to-[hsl(var(--gradient-to))] opacity-5"></div>
        <div className="container relative px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div className="flex flex-col gap-6 md:gap-8">
              <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium w-fit" data-testid="text-eyebrow">
                <Zap className="h-4 w-4 text-primary" />
                AI-Powered English Coach
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold leading-tight tracking-tight" data-testid="text-hero-title">
                Speak Smarter, Sound Professional in Every Meeting
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl" data-testid="text-hero-subtitle">
                Get real-time AI corrections for grammar, vocabulary, and tone during meetings. Improve your English speaking skills with instant feedback and detailed analytics.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="px-10 py-6 text-base" asChild data-testid="button-start-practice">
                  <a href="/api/login">Start Free Practice</a>
                </Button>
                <Button size="lg" variant="outline" className="px-10 py-6 text-base backdrop-blur-sm" data-testid="button-watch-demo">
                  Watch Demo
                </Button>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-social-proof">
                Join 10,000+ professionals improving their English daily
              </p>
            </div>
            
            <div className="relative">
              <Card className="overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50">
                      <div className="flex-1 space-y-2">
                        <p className="text-sm font-mono text-muted-foreground line-through" data-testid="text-original-example">
                          "I am not go to meeting yesterday."
                        </p>
                        <p className="text-sm font-medium" data-testid="text-corrected-example">
                          ✓ "I didn't go to the meeting yesterday."
                        </p>
                        <p className="text-sm text-primary" data-testid="text-professional-example">
                          💎 "Unfortunately, I couldn't attend the meeting yesterday."
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-4/5 bg-primary rounded-full"></div>
                      </div>
                      <span className="font-medium">Fluency: 8.2/10</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4" data-testid="text-how-it-works-title">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to better English speaking
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            <Card className="hover-elevate">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <CardTitle className="text-xl">Start Speaking</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Choose solo practice or create a meeting room. Just click record and start speaking naturally.
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <CardTitle className="text-xl">Get Real-Time Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  AI analyzes your speech and provides instant corrections for grammar, vocabulary, and professional phrasing.
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <CardTitle className="text-xl">Track Your Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Review detailed reports with your top mistakes, fluency scores, and personalized improvement suggestions.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4" data-testid="text-features-title">Powerful Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to speak confidently in any professional setting
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Mic className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Real-Time Transcription</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Powered by OpenAI Whisper for accurate speech-to-text conversion in multiple accents.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>AI Corrections</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Get instant grammar fixes and professional phrasing suggestions as you speak.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Multi-Speaker Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Practice with friends or team members. Each person gets individual feedback.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Progress Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Track your improvement with detailed charts, fluency scores, and mistake patterns.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Fluency Scoring</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Get objective fluency ratings from 1-10 with clear explanations and improvement tips.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Vocabulary Builder</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Learn better words and phrases to elevate your professional communication.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4" data-testid="text-pricing-title">Simple, Transparent Pricing</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that works best for you
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="hover-elevate">
              <CardHeader className="space-y-4 pb-8">
                <CardTitle className="text-2xl">Free</CardTitle>
                <div>
                  <span className="text-4xl font-bold">₹0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">20 minutes practice/month</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Solo practice mode</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Basic corrections</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Session reports</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full" asChild data-testid="button-plan-free">
                  <a href="/api/login">Get Started</a>
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="hover-elevate border-primary shadow-lg relative">
              <div className="absolute -top-4 left-0 right-0 flex justify-center">
                <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
              <CardHeader className="space-y-4 pb-8 pt-8">
                <CardTitle className="text-2xl">Pro</CardTitle>
                <div>
                  <span className="text-4xl font-bold">₹499</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Unlimited practice time</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Multi-speaker meetings</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Advanced AI feedback</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Downloadable reports</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Progress analytics</span>
                  </li>
                </ul>
                <Button className="w-full" asChild data-testid="button-plan-pro">
                  <a href="/api/login">Upgrade to Pro</a>
                </Button>
              </CardContent>
            </Card>

            {/* Team Plan */}
            <Card className="hover-elevate">
              <CardHeader className="space-y-4 pb-8">
                <CardTitle className="text-2xl">Team</CardTitle>
                <div>
                  <span className="text-4xl font-bold">₹1,999</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Up to 10 users</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Everything in Pro</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Shared team reports</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Analytics dashboard</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">Priority support</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full" asChild data-testid="button-plan-team">
                  <a href="/api/login">Contact Sales</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4" data-testid="text-faq-title">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know about SpeakWise AI
            </p>
          </div>
          <Accordion type="single" collapsible className="max-w-3xl mx-auto">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-how-it-works">
                How does SpeakWise AI work?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                SpeakWise AI uses OpenAI's Whisper for accurate speech-to-text transcription and GPT-5 for intelligent grammar correction and professional phrasing suggestions. Simply speak, and our AI analyzes your speech in real-time to provide instant feedback.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-accuracy">
                How accurate is the AI feedback?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Our AI is trained on millions of conversations and achieves over 95% accuracy in grammar correction. It understands context and provides suggestions that make sense for professional communication.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-languages">
                What accents and languages are supported?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                SpeakWise AI works with all English accents including Indian, American, British, Australian, and more. The AI is designed to understand non-native speakers and provide helpful corrections regardless of your native language.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-4">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-privacy">
                Is my data private and secure?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Yes. All your practice sessions are encrypted and stored securely. We never share your data with third parties. You can delete your data at any time from your account settings.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-5">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-cancel">
                Can I cancel my subscription anytime?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Absolutely. You can cancel your Pro or Team subscription at any time. You'll continue to have access until the end of your billing period, and you won't be charged again.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-6">
              <AccordionTrigger className="text-left" data-testid="accordion-trigger-meeting-room">
                How do meeting rooms work?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Create a meeting room and share the link with up to 10 participants. Each person speaks and receives individual AI feedback. It's perfect for team practice sessions or English conversation groups.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 md:py-16 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                  <Mic className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-semibold">SpeakWise AI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Speak smarter, sound professional in every meeting.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#features" className="hover-elevate inline-block px-1 py-0.5 rounded">Features</a></li>
                <li><a href="#pricing" className="hover-elevate inline-block px-1 py-0.5 rounded">Pricing</a></li>
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">Roadmap</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">Documentation</a></li>
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">Help Center</a></li>
                <li><a href="#faq" className="hover-elevate inline-block px-1 py-0.5 rounded">FAQ</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">About</a></li>
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">Privacy</a></li>
                <li><a href="#" className="hover-elevate inline-block px-1 py-0.5 rounded">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© 2025 SpeakWise AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
