import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from 'd3-force'
import { GraphNode, GraphEdge } from '../../types/graph'

interface GraphEngineOptions {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onNodeClick?: (node: GraphNode) => void
  onNodeHover?: (node: GraphNode | null) => void
}

export function useGraphEngine(
  containerRef: React.RefObject<HTMLDivElement>,
  options: GraphEngineOptions
) {
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const nodeMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map())
  const edgeLinesRef = useRef<Map<string, THREE.Line>>(new Map())
  const controlsRef = useRef<OrbitControls | null>(null)
  const frameRef = useRef<number>(0)
  const initializedRef = useRef(false)

  const initScene = useCallback(() => {
    if (!containerRef.current || initializedRef.current) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050a1a) // Deep navy background
    scene.fog = new THREE.FogExp2(0x050a1a, 0.002) // Reduced fog density (was 0.008)

    // Camera with aspect ratio safety
    const aspect = height > 0 ? width / height : 1
    const camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 3000)
    camera.position.set(0, 0, 150) // Moved closer (was 200)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Ambient + point lights for node glow effect
    const ambientLight = new THREE.AmbientLight(0x1a1a2e, 2)
    scene.add(ambientLight)

    const pointLight1 = new THREE.PointLight(0xff6600, 3, 300) // Orange for whale activity
    pointLight1.position.set(100, 100, 100)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0x0088ff, 2, 300) // Blue accent
    pointLight2.position.set(-100, -50, -100)
    scene.add(pointLight2)

    // Particle star field background (3000 points)
    const starGeometry = new THREE.BufferGeometry()
    const starPositions = new Float32Array(3000 * 3)
    for (let i = 0; i < 3000 * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 2000
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      transparent: true,
      opacity: 0.4,
    })
    scene.add(new THREE.Points(starGeometry, starMaterial))

    // OrbitControls for mouse interaction
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.screenSpacePanning = false
    controls.minDistance = 50
    controls.maxDistance = 800
    controlsRef.current = controls

    sceneRef.current = scene
    cameraRef.current = camera
    rendererRef.current = renderer
    initializedRef.current = true
  }, [])

  const createNodeMesh = useCallback((node: GraphNode): THREE.Mesh => {
    // Node size = sqrt(wallet value) for visual scaling
    const size = Math.max(2, Math.min(15, Math.sqrt(Math.max(node.balanceEth, 1) / 100) * 3))
    const geometry = new THREE.SphereGeometry(size, 16, 16)

    // Color: orange for recently active, blue for dormant, gold for exchange
    let color = 0x4488ff // Default blue
    if (node.isRecentlyActive) color = 0xff6600 // Orange - recent activity
    if (node.isExchange) color = 0xffd700 // Gold - known exchange
    if (node.isWhale && node.balanceEth >= 10000) color = 0xff4444 // Red - massive whale

    const material = new THREE.MeshPhongMaterial({
      color,
      emissive: color,
      emissiveIntensity: node.isRecentlyActive ? 1.0 : 0.6, // Even brighter
      transparent: true,
      opacity: 0.95,
      shininess: 100,
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData = node
    return mesh
  }, [])

  const createEdgeLine = useCallback(
    (edge: GraphEdge, fromPos: THREE.Vector3, toPos: THREE.Vector3): THREE.Line => {
      const points = [fromPos.clone(), toPos.clone()]
      const geometry = new THREE.BufferGeometry().setFromPoints(points)

      // Edge thickness visual: thicker = more volume transferred
      const opacity = Math.min(0.9, 0.2 + (edge.valueEth / 1000) * 0.7)
      const material = new THREE.LineBasicMaterial({
        color: edge.isRecent ? 0xff6600 : 0x224466,
        transparent: true,
        opacity,
      })

      return new THREE.Line(geometry, material)
    },
    []
  )

  const buildGraph = useCallback(() => {
    if (!sceneRef.current) return

    const scene = sceneRef.current

    // Clear old meshes
    nodeMeshesRef.current.forEach((mesh) => scene.remove(mesh))
    edgeLinesRef.current.forEach((line) => scene.remove(line))
    nodeMeshesRef.current.clear()
    edgeLinesRef.current.clear()

    const { nodes, edges } = options

    if (nodes.length === 0) return

    // Deep clone nodes for D3 simulation (it mutates them)
    const simNodes = nodes.map((n) => ({ ...n }))
    const simEdges = edges.map((e) => ({
      source: typeof e.source === 'string' ? e.source : e.source.id,
      target: typeof e.target === 'string' ? e.target : e.target.id,
      valueEth: e.valueEth,
      txCount: e.txCount,
      isRecent: e.isRecent,
    }))

    // D3 force simulation for layout
    const simulation = forceSimulation(simNodes as any)
      .force(
        'link',
        forceLink(simEdges as any)
          .id((d: any) => d.id)
          .distance(60)
      )
      .force('charge', forceManyBody().strength(-200))
      .force('center', forceCenter(0, 0))
      .force('collision', forceCollide(20))
      .stop()

    // Run simulation synchronously for initial stable layout
    for (let i = 0; i < 200; ++i) simulation.tick()

    // Create node meshes at computed positions
    simNodes.forEach((node: any) => {
      const mesh = createNodeMesh(node)
      // Use calculated x/y or small random spread if simulation didn't run
      const x = typeof node.x === 'number' ? node.x : (Math.random() - 0.5) * 100
      const y = typeof node.y === 'number' ? node.y : (Math.random() - 0.5) * 100
      const z = (Math.random() - 0.5) * 50
      mesh.position.set(x, y, z)
      scene.add(mesh)
      nodeMeshesRef.current.set(node.id, mesh)
    })

    // Create edge lines between positioned nodes
    simEdges.forEach((edge: any) => {
      const sourceId = typeof edge.source === 'object' ? edge.source.id : edge.source
      const targetId = typeof edge.target === 'object' ? edge.target.id : edge.target
      const fromMesh = nodeMeshesRef.current.get(sourceId)
      const toMesh = nodeMeshesRef.current.get(targetId)
      if (fromMesh && toMesh) {
        const line = createEdgeLine(edge, fromMesh.position, toMesh.position)
        scene.add(line)
        edgeLinesRef.current.set(`${sourceId}-${targetId}`, line)
      }
    })
  }, [options.nodes, options.edges, createNodeMesh, createEdgeLine])

  const animate = useCallback(() => {
    frameRef.current = requestAnimationFrame(animate)

    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return

    // Update controls
    controlsRef.current?.update()

    // Pulse recently active nodes
    nodeMeshesRef.current.forEach((mesh) => {
      const node = mesh.userData as GraphNode
      if (node.isRecentlyActive) {
        const mat = mesh.material as THREE.MeshPhongMaterial
        mat.emissiveIntensity = 0.4 + Math.sin(Date.now() * 0.003) * 0.4
      }
    })

    rendererRef.current.render(sceneRef.current, cameraRef.current)
  }, [])

  // Mouse interaction for hover tooltips (already handled by mousemove)
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      )

      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, cameraRef.current)

      const meshes = Array.from(nodeMeshesRef.current.values())
      const intersects = raycaster.intersectObjects(meshes)

      if (intersects.length > 0) {
        options.onNodeHover?.(intersects[0].object.userData as GraphNode)
        document.body.style.cursor = 'pointer'
      } else {
        options.onNodeHover?.(null)
        document.body.style.cursor = 'default'
      }
    },
    [options.onNodeHover]
  )

  // Mouse click for node selection
  const handleClick = useCallback(
    (event: MouseEvent) => {
      if (!containerRef.current || !cameraRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      )

      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, cameraRef.current)

      const meshes = Array.from(nodeMeshesRef.current.values())
      const intersects = raycaster.intersectObjects(meshes)

      if (intersects.length > 0) {
        options.onNodeClick?.(intersects[0].object.userData as GraphNode)
      }
    },
    [options.onNodeClick]
  )

  // Mouse wheel for zoom
  const handleWheel = useCallback((event: WheelEvent) => {
    if (!cameraRef.current) return
    event.preventDefault()
    const zoomSpeed = 0.1
    cameraRef.current.position.z += event.deltaY * zoomSpeed
    cameraRef.current.position.z = Math.max(50, Math.min(500, cameraRef.current.position.z))
  }, [])

  // Initialize scene and start animation
  useEffect(() => {
    initScene()
    animate()

    const container = containerRef.current
    container?.addEventListener('mousemove', handleMouseMove)
    container?.addEventListener('click', handleClick)

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries[0] || !container || !cameraRef.current || !rendererRef.current) return
      const { width: w, height: h } = entries[0].contentRect
      cameraRef.current.aspect = w / h
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    })
    
    if (container) {
      resizeObserver.observe(container)
    }

    return () => {
      cancelAnimationFrame(frameRef.current)
      container?.removeEventListener('mousemove', handleMouseMove)
      container?.removeEventListener('click', handleClick)
      resizeObserver.disconnect()
      controlsRef.current?.dispose()
      rendererRef.current?.dispose()
      if (rendererRef.current?.domElement && container?.contains(rendererRef.current.domElement)) {
        container.removeChild(rendererRef.current.domElement)
      }
      initializedRef.current = false
    }
  }, [])

  // Rebuild graph when data changes
  useEffect(() => {
    if (initializedRef.current) {
      buildGraph()
    }
  }, [options.nodes, options.edges])

  return { nodeMeshesRef, edgeLinesRef }
}
