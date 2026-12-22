import { createRoot } from 'react-dom/client'
import { Button } from '@/components/ui/button'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <main className="grid gap-4 p-6">
    <h1 className="font-heading text-2xl font-medium">Setup works. Screens come next.</h1>
    <div className="flex gap-3">
      <Button variant="outline" size="lg">Other dates</Button>
      <Button size="lg">Reserve</Button>
    </div>
  </main>,
)
