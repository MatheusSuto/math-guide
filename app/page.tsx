"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

declare global {
  interface Window {
    Desmos: {
      GraphingCalculator: (
        element: HTMLElement,
        options?: any,
      ) => {
        setExpression: (expression: { latex: string; id?: string }) => void
        removeExpression: (expression: { id: string }) => void
        setExpressions: (expressions: Array<{ latex: string; id?: string }>) => void
        resize: () => void
        destroy: () => void
      }
    }
  }
}

const sampleExpressions = [
  { label: "Linear", expression: "y = 2x + 1", description: "A straight line with slope 2" },
  { label: "Quadratic", expression: "y = x^2 - 4x + 3", description: "A parabola opening upward" },
  { label: "Sine Wave", expression: "y = \\sin(x)", description: "A periodic sine function" },
  { label: "Circle", expression: "x^2 + y^2 = 25", description: "A circle with radius 5" },
  { label: "Exponential", expression: "y = 2^x", description: "An exponential growth function" },
]

export default function GraphLearningPage() {
  const [expression, setExpression] = useState("y = x^2")
  const [isLoading, setIsLoading] = useState(true)
  const [calculator, setCalculator] = useState<any>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const calculatorRef = useRef<HTMLDivElement>(null)
  const scriptLoadedRef = useRef(false)
  const calculatorInitializedRef = useRef(false)

  useEffect(() => {
    if (calculatorInitializedRef.current) return

    const loadDesmosScript = () => {
      if (window.Desmos) {
        initializeCalculator()
        return
      }

      if (scriptLoadedRef.current) return

      console.log("[v0] Loading Desmos script")
      const script = document.createElement("script")
      script.src = "https://www.desmos.com/api/v1.11/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6"
      script.async = true

      script.onload = () => {
        console.log("[v0] Desmos script loaded successfully")
        scriptLoadedRef.current = true
        initializeCalculator()
      }

      script.onerror = () => {
        console.error("[v0] Failed to load Desmos script")
        setIsLoading(false)
      }

      document.head.appendChild(script)
    }

    const initializeCalculator = () => {
      if (calculatorInitializedRef.current || !calculatorRef.current || !window.Desmos) return

      try {
        console.log("[v0] Initializing Desmos calculator")
        const calc = window.Desmos.GraphingCalculator(calculatorRef.current, {
          expressions: true,
          settingsMenu: true,
          zoomButtons: true,
          expressionsTopbar: true,
          pointsOfInterest: true,
          trace: true,
          border: true,
          lockViewport: false,
          expressionsCollapsed: false,
          capExpressionSize: false,
          graphpaper: true,
          showGrid: true,
          showXAxis: true,
          showYAxis: true,
          xAxisNumbers: true,
          yAxisNumbers: true,
          keypad: true,
          graphing: true,
          pasteGraphLink: true,
          clearIntoDegreeMode: false,
          restrictedFunctions: false,
        })

        setCalculator(calc)
        calculatorInitializedRef.current = true
        setIsLoading(false)

        // Set initial expression
        calc.setExpression({ latex: expression })
        console.log("[v0] Desmos calculator initialized successfully")
      } catch (error) {
        console.error("[v0] Failed to initialize Desmos calculator:", error)
        setIsLoading(false)
      }
    }

    loadDesmosScript()

    return () => {
      if (calculator && calculatorInitializedRef.current) {
        calculator.destroy()
        calculatorInitializedRef.current = false
      }
    }
  }, [])

  const updateGraph = useCallback(() => {
    if (calculator && expression.trim()) {
      try {
        calculator.setExpressions([{ latex: expression, id: "main-expression" }])
      } catch (error) {
        console.error("Error updating graph:", error)
      }
    }
  }, [calculator, expression])

  const loadSample = useCallback(
    (sampleExpression: string) => {
      setExpression(sampleExpression)
      if (calculator) {
        try {
          calculator.setExpressions([{ latex: sampleExpression, id: "main-expression" }])
        } catch (error) {
          console.error("Error loading sample:", error)
        }
      }
    },
    [calculator],
  )

  const clearGraph = useCallback(() => {
    setExpression("")
    if (calculator) {
      try {
        calculator.removeExpression({ id: "main-expression" })
      } catch (error) {
        console.error("Error clearing graph:", error)
      }
    }
  }, [calculator])

  const toggleFullscreen = useCallback(() => {
    if (calculatorRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen()
      } else {
        calculatorRef.current.requestFullscreen()
      }
    }
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Graph Explorer</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Learn to understand and manipulate mathematical graphs interactively. Enter expressions above and watch them
            come to life below!
          </p>
        </div>

        {/* Input Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Mathematical Expression Input</CardTitle>
            <CardDescription>
              Enter mathematical expressions using LaTeX notation (e.g., y = x^2, x^2 + y^2 = 25)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Textarea
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                placeholder="Enter your mathematical expression here... (e.g., y = x^2 + 2x - 1)"
                className="min-h-[100px] font-mono text-lg"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    updateGraph()
                  }
                }}
              />
              <div className="flex gap-2 flex-wrap">
                <Button onClick={updateGraph} className="bg-blue-600 hover:bg-blue-700" disabled={!calculator}>
                  Update Graph
                </Button>
                <Button onClick={clearGraph} variant="outline" disabled={!calculator}>
                  Clear
                </Button>
                <Button onClick={toggleFullscreen} variant="outline" disabled={!calculator}>
                  Fullscreen
                </Button>
              </div>
            </div>

            {/* Sample Expressions */}
            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300">Try these examples:</h3>
              <div className="flex flex-wrap gap-2">
                {sampleExpressions.map((sample, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
                    onClick={() => loadSample(sample.expression)}
                    title={sample.description}
                  >
                    {sample.label}: {sample.expression}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Graph Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Interactive Desmos Calculator</CardTitle>
            <CardDescription>
              Full-featured Desmos graphing calculator with expression input, zoom, and all interactive features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg z-10">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Loading Desmos Calculator...</p>
                  </div>
                </div>
              )}
              {!isLoading && calculator && (
                <Button
                  onClick={toggleFullscreen}
                  variant="secondary"
                  size="sm"
                  className="absolute top-2 right-2 z-20 bg-white/90 hover:bg-white shadow-md border"
                  title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                >
                  {isFullscreen ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                      />
                    </svg>
                  )}
                </Button>
              )}
              <div
                ref={calculatorRef}
                className="w-full h-[500px] border rounded-lg bg-white"
                style={{ minHeight: "500px" }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Learning Tips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Learning Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-semibold text-blue-600 dark:text-blue-400">LaTeX Syntax:</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-300">
                  <li>• Use ^ for exponents: x^2, x^3</li>
                  <li>• Functions: \\sin(x), \\cos(x), \\log(x)</li>
                  <li>
                    • Fractions: \\frac{"{"}a{"}"}
                    {"{"}b{"}"}
                  </li>
                  <li>
                    • Square root: \\sqrt{"{"}x{"}"}
                  </li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-green-600 dark:text-green-400">Interactive Features:</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-300">
                  <li>• Click and drag to pan the graph</li>
                  <li>• Scroll to zoom in/out</li>
                  <li>• Use the expression list on the left</li>
                  <li>• Click points for coordinates</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
