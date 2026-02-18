"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  ShoppingBag,
  LayoutDashboard,
  Search,
  Database,
  Cpu,
  ShieldCheck,
  Upload,
  BarChart3,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { MintButton } from "@/components/MintButton";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"marketplace" | "dashboard">(
    "marketplace",
  );

  return (
    <div className="min-h-screen bg-background text-white selection:bg-purple-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 mx-4 mt-4 px-6 py-4 flex items-center justify-between shadow-2xl shadow-purple-900/10">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center">
            <Database className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            DE-RAG
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
          <button
            onClick={() => setActiveTab("marketplace")}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2",
              activeTab === "marketplace"
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20"
                : "text-gray-400 hover:text-white hover:bg-white/5",
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            Marketplace
          </button>
          <button
            onClick={() => setActiveTab("dashboard")}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2",
              activeTab === "dashboard"
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20"
                : "text-gray-400 hover:text-white hover:bg-white/5",
            )}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <ConnectButton
            chainStatus="icon"
            showBalance={false}
            accountStatus={{
              smallScreen: "avatar",
              largeScreen: "full",
            }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeTab === "marketplace" ? <MarketplaceView /> : <DashboardView />}
      </main>

      {/* Mobile Tab Navigation (Bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-white/10 p-4 flex justify-around items-center z-50">
        <button
          onClick={() => setActiveTab("marketplace")}
          className={cn(
            "flex flex-col items-center gap-1",
            activeTab === "marketplace" ? "text-purple-400" : "text-gray-500",
          )}
        >
          <ShoppingBag className="h-6 w-6" />
          <span className="text-xs">Market</span>
        </button>
        <button
          onClick={() => setActiveTab("dashboard")}
          className={cn(
            "flex flex-col items-center gap-1",
            activeTab === "dashboard" ? "text-purple-400" : "text-gray-500",
          )}
        >
          <LayoutDashboard className="h-6 w-6" />
          <span className="text-xs">Dashboard</span>
        </button>
      </div>
    </div>
  );
}

function MarketplaceView() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20 border border-white/10 p-8 md:p-12">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Decentralized Knowledge Asset Marketplace
          </h1>
          <p className="text-gray-400 text-lg mb-8">
            Upload your knowledge, mint NFT licenses, and earn from every query.
            Powered by Bonding Curves on Base L2.
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search knowledge bases..."
                className="pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all w-full md:w-80 text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="group glass-panel hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 p-5 rounded-2xl border border-white/5"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                <Cpu className="h-5 w-5 text-blue-400" />
              </div>
              <MintButton tokenId={i} price={`0.0${i}5`} />
            </div>

            <h3 className="font-bold text-lg mb-1 group-hover:text-purple-400 transition-colors">
              Medical Research Dataset {i}
            </h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2">
              Comprehensive analysis of recent immunological studies
              (2024-2025). Optimized for RAG retrieval.
            </p>

            <div className="flex items-center justify-between text-xs text-gray-400 border-t border-white/5 pt-4">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </span>
              <span className="font-mono">Vol: 12.5 ETH</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardView() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Knowledge Assets</h2>
        <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition-all flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Upload New Knowledge
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <Database className="h-4 w-4" />
            </div>
            <span className="text-sm text-gray-400">Total Assets</span>
          </div>
          <p className="text-2xl font-bold">12</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-500/20 text-green-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <span className="text-sm text-gray-400">Total Earnings</span>
          </div>
          <p className="text-2xl font-bold">4.2 ETH</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm text-gray-400">Active Licenses</span>
          </div>
          <p className="text-2xl font-bold">158</p>
        </div>
      </div>

      {/* Asset List */}
      <div className="glass-panel overflow-hidden rounded-2xl border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 text-gray-400 font-medium">
              <tr>
                <th className="px-6 py-4">Asset Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Price (Bonding Curve)</th>
                <th className="px-6 py-4">Usage Count</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[1, 2, 3].map((i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium">
                    Financial Reports Q{i} 2025
                  </td>
                  <td className="px-6 py-4 text-gray-400">PDF/Vector</td>
                  <td className="px-6 py-4 font-mono text-green-400">
                    0.0{i}5 ETH
                  </td>
                  <td className="px-6 py-4">1,2{i}0</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-500/20">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-purple-400 hover:text-purple-300 transition-colors">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
