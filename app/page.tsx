import Link from "next/link";
import { Button } from "@/components/ui/button";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navigation Bar */}
      <nav className="w-full bg-white border-b border-gray-200 shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold text-blue-600 tracking-tight">
          NeoConnect
        </div>
        <div className="space-x-4">
          <Link href="/login">
            <Button variant="outline" className="text-blue-600 border-blue-600 hover:bg-blue-50">
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Create Account
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-8">
          <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight sm:text-6xl">
            A Safe Space for <span className="text-blue-600">Staff Feedback</span>
          </h1>
          <p className="mt-4 text-xl text-gray-600 leading-relaxed">
            Submit complaints securely, vote on company-wide polls, and track how management is turning your feedback into real, actionable change.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 h-14">
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 h-14">
                Staff Login
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full text-left">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Trackable Cases</h3>
            <p className="text-gray-500">Every submission receives a unique tracking ID so your voice never gets lost in the void.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Anonymous Option</h3>
            <p className="text-gray-500">Speak up without fear. Toggle anonymity to hide your identity while still getting issues resolved.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Public Hub</h3>
            <p className="text-gray-500">Transparency matters. View resolved cases, impact tracking, and meeting minutes company-wide.</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}