import React, { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Chart } from 'react-chartjs-2'
import { getPriceHistory, getTransactions } from '../../api/client'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
)

interface PricePoint {
  timestamp: number
  price: number
}

interface WhaleEvent {
  timestamp: number
  valueEth: number
  type: 'IN' | 'OUT'
}

export function PriceCorrelation() {
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([])
  const [whaleEvents, setWhaleEvents] = useState<WhaleEvent[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [priceRes, txRes] = await Promise.all([
          getPriceHistory('ethereum'),
          getTransactions(100),
        ])

        setPriceHistory(priceRes.data.prices || [])

        // Map transactions to whale events (IN/OUT of exchanges)
        const EXCHANGES = [
          '0x28C6c06298d514Db089934071355E5743bf21d60', // Binance
          '0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549', // Binance
          '0xDFd5293D8e347dFe59E90eFd55b2956a1343963D', // Coinbase
          '0xA090e606E30bD747d4E6245a1517EbE430F0057e', // Kraken
        ]

        const events: WhaleEvent[] = (txRes.data || []).map((tx: any) => {
          const isFromExchange = EXCHANGES.includes(tx.from_address)
          const isToExchange = EXCHANGES.includes(tx.to_address)
          
          return {
            timestamp: tx.tx_timestamp,
            valueEth: tx.value_eth,
            type: isFromExchange ? 'IN' : 'OUT', // IN if from exchange to whale, OUT if from whale to exchange
          }
        })
        setWhaleEvents(events)
      } catch (err) {
        console.error('Failed to fetch price correlation data:', err)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 120000) // refresh every 2m
    return () => clearInterval(interval)
  }, [])

  if (priceHistory.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
        Loading price data...
      </div>
    )
  }

  const labels = priceHistory.map((p) => {
    const d = new Date(p.timestamp * 1000)
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  })

  const priceData = priceHistory.map((p) => p.price)

  const whaleInData = priceHistory.map((p) => {
    const event = whaleEvents.find(
      (e) => Math.abs(e.timestamp - p.timestamp) < 1800 && e.type === 'IN'
    )
    return event ? event.valueEth : null
  })

  const whaleOutData = priceHistory.map((p) => {
    const event = whaleEvents.find(
      (e) => Math.abs(e.timestamp - p.timestamp) < 1800 && e.type === 'OUT'
    )
    return event ? event.valueEth : null
  })

  const data = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'ETH Price (USD)',
        data: priceData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.08)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 0,
        borderWidth: 2,
      },
      {
        type: 'bar' as const,
        label: 'Whale IN (ETH)',
        data: whaleInData,
        backgroundColor: 'rgba(34,197,94,0.7)',
        yAxisID: 'y1',
        barThickness: 8,
      },
      {
        type: 'bar' as const,
        label: 'Whale OUT (ETH)',
        data: whaleOutData,
        backgroundColor: 'rgba(239,68,68,0.7)',
        yAxisID: 'y1',
        barThickness: 8,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { labels: { color: '#9ca3af', font: { size: 11 } } },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.9)',
        titleColor: '#fff',
        bodyColor: '#9ca3af',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: '#4b5563', maxTicksLimit: 12 },
        grid: { color: 'rgba(255,255,255,0.03)' },
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        ticks: {
          color: '#3b82f6',
          callback: (v: any) => `$${Number(v).toLocaleString()}`,
        },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
      y1: {
        type: 'linear' as const,
        position: 'right' as const,
        ticks: {
          color: '#9ca3af',
          callback: (v: any) => `${v}Ξ`,
        },
        grid: { drawOnChartArea: false },
      },
    },
  }

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
          Price Correlation — 24h
        </span>
        <span className="text-[10px] text-gray-600 font-mono">
          ETH/USD vs Whale Flows
        </span>
      </div>
      <div className="h-[calc(100%-1.5rem)]">
        <Chart type="bar" data={data} options={options} />
      </div>
    </div>
  )
}
