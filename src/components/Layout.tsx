import { Header } from './Header'
import { Footer } from './Footer'
import { ToastContainer } from './ToastContainer'
import { WishlistDrawer } from './WishlistDrawer'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-cream text-espresso">
      <Header />
      <main className="flex-1 w-full mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-12 sm:pt-7 sm:pb-16">
        {children}
      </main>
      <Footer />
      <WishlistDrawer />
      <ToastContainer />
    </div>
  )
}
