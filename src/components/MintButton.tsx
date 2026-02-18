"use client";

import * as React from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { Loader2 } from "lucide-react";

const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Replace with deployed address
// minimal ABI for buyLicense
const ABI = [
  {
    inputs: [
      { internalType: "uint256", name: "id", type: "uint256" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "buyLicense",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
] as const;

export function MintButton({
  tokenId,
  price,
}: {
  tokenId: number;
  price: string;
}) {
  const { data: hash, writeContract, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleBuy = async () => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: ABI,
      functionName: "buyLicense",
      args: [BigInt(tokenId), BigInt(1)],
      value: parseEther(price), // Sending exact price for now, typically calculate dynamic price first
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleBuy}
        disabled={isPending || isConfirming}
        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-bold shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center transition-all duration-300 transform active:scale-95"
      >
        {isPending || isConfirming ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : null}
        {isSuccess ? "Purchased!" : `Buy License (${price} ETH)`}
      </button>
      {isSuccess && (
        <a
          href={`https://sepolia.basescan.org/tx/${hash}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-green-400 hover:underline text-center"
        >
          View on BaseScan
        </a>
      )}
    </div>
  );
}
