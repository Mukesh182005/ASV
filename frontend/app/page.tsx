import { ASVApp } from "@/components/asv/asv-app"

export default function Home() {
  // Full-height, no padding: the app shell itself decides its width.
  // Phones/tablets get a centred column; laptops (lg+) get the full window.
  return (
    <main className="flex h-[100dvh] w-full justify-center bg-[#F5F5F5]">
      <ASVApp />
    </main>
  )
}
