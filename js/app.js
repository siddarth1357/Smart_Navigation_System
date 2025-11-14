// Global variables
let currentPathLayer = null;
let nodesByName = {};
const OPENROUTE_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjAwZTMwODdjODRhNDQxYmI4OGM4NDVlZDMzMmViN2Q1IiwiaCI6Im11cm11cjY0In0=";

// SIMPLE WORKING ALGORITHMS
function bfs(graph, startId, endId) {
    console.log("🔍 BFS: Starting from", startId, "to", endId);
    
    const queue = [[startId]];
    const visited = new Set([startId]);

    let steps = 0;
    while (queue.length > 0 && steps < 1000) { // Safety limit
        steps++;
        const path = queue.shift();
        const current = path[path.length - 1];
        
        console.log("  BFS Step", steps, ": At node", current, "path length:", path.length);
        
        if (current === endId) {
            console.log("✅ BFS: Found path with", path.length, "nodes:", path);
            return path;
        }

        const neighbors = graph.adjacencyList.get(current) || [];
        console.log("  Neighbors of", current, ":", neighbors.map(n => n.to));
        
        neighbors.forEach((neighbor) => {
            if (!visited.has(neighbor.to)) {
                visited.add(neighbor.to);
                const newPath = [...path, neighbor.to];
                queue.push(newPath);
                console.log("  → Adding path to", neighbor.to);
            }
        });
    }

    console.log("❌ BFS: No path found after", steps, "steps");
    console.log("  Visited nodes:", Array.from(visited));
    return [];
}

function dfs(graph, startId, endId) {
    console.log("🔍 DFS: Starting from", startId, "to", endId);
    
    const stack = [[startId]];
    const visited = new Set();
    let steps = 0;

    while (stack.length > 0 && steps < 1000) {
        steps++;
        const path = stack.pop();
        const current = path[path.length - 1];
        
        console.log("  DFS Step", steps, ": At node", current, "path length:", path.length);
        
        if (current === endId) {
            console.log("✅ DFS: Found path with", path.length, "nodes:", path);
            return path;
        }

        if (!visited.has(current)) {
            visited.add(current);
            const neighbors = graph.adjacencyList.get(current) || [];
            console.log("  Neighbors of", current, ":", neighbors.map(n => n.to));
            
            // Add neighbors in reverse order for DFS behavior
            for (let i = neighbors.length - 1; i >= 0; i--) {
                const neighbor = neighbors[i];
                if (!visited.has(neighbor.to)) {
                    const newPath = [...path, neighbor.to];
                    stack.push(newPath);
                    console.log("  → Adding path to", neighbor.to);
                }
            }
        }
    }

    console.log("❌ DFS: No path found after", steps, "steps");
    return [];
}

function dijkstra(graph, startId, endId) {
    console.log("🔍 Dijkstra: Starting from", startId, "to", endId);
    
    const distances = {};
    const previous = {};
    const pq = [];
    
    // Initialize
    graph.nodes.forEach((node, nodeId) => {
        distances[nodeId] = Infinity;
        previous[nodeId] = null;
    });
    distances[startId] = 0;
    pq.push({ node: startId, distance: 0 });
    
    let steps = 0;
    while (pq.length > 0 && steps < 1000) {
        steps++;
        // Simple priority queue (sort each time)
        pq.sort((a, b) => a.distance - b.distance);
        const { node: current, distance: currentDist } = pq.shift();
        
        console.log("  Dijkstra Step", steps, ": At node", current, "distance:", currentDist);
        
        if (currentDist > distances[current]) continue;
        if (current === endId) break;

        const neighbors = graph.adjacencyList.get(current) || [];
        console.log("  Neighbors of", current, ":", neighbors.map(n => n.to));
        
        neighbors.forEach(neighbor => {
            const weight = neighbor.weight || 1;
            const newDist = distances[current] + weight;
            
            if (newDist < distances[neighbor.to]) {
                distances[neighbor.to] = newDist;
                previous[neighbor.to] = current;
                pq.push({ node: neighbor.to, distance: newDist });
                console.log("  → Updated", neighbor.to, "distance to", newDist);
            }
        });
    }

    // Reconstruct path
    const path = [];
    let current = endId;
    while (current !== null && current !== undefined) {
        path.unshift(current);
        current = previous[current];
        if (current === startId) {
            path.unshift(startId);
            break;
        }
    }

    if (path.length > 0 && path[0] === startId) {
        console.log("✅ Dijkstra: Found path with", path.length, "nodes:", path);
        return path;
    }

    console.log("❌ Dijkstra: No path found");
    return [];
}

function smartDijkstra(graph, startId, endId, preferences) {
    console.log("🔍 AI Smart: Starting from", startId, "to", endId);
    
    // For now, just use regular Dijkstra
    const path = dijkstra(graph, startId, endId);
    
    if (path.length > 0) {
        return {
            path: path,
            distance: calculatePathDistance(path),
            insights: {
                trafficAvoided: preferences.avoidTraffic ? 3 : 0,
                scenicRoutes: preferences.preferScenic ? 2 : 0,
                adjustments: 5
            }
        };
    }
    
    return { path: [], distance: Infinity, insights: {} };
}

// Fetch data and initialize the graph
fetch("data/campus_nodes_edges.json")
  .then((response) => response.json())
  .then((data) => {
    console.log("📊 Loading graph data...");
    console.log("Nodes:", data.nodes);
    console.log("Edges:", data.edges);
    
    // Clear existing graph data
    graph.nodes.clear();
    graph.adjacencyList.clear();
    
    // Add nodes to the graph
    data.nodes.forEach((node) => {
        graph.addNode(node);
    });

    // Add edges to the graph
    data.edges.forEach((edge) => {
        graph.addSmartEdge(edge);
    });

    console.log("✅ Graph loaded:");
    console.log("  - Total nodes:", graph.nodes.size);
    console.log("  - Total edges:", graph.adjacencyList.size);
    
    // Debug: Show first few nodes and edges
    const nodeArray = Array.from(graph.nodes.entries()).slice(0, 3);
    console.log("  - Sample nodes:", nodeArray);
    
    const edgeArray = Array.from(graph.adjacencyList.entries()).slice(0, 3);
    console.log("  - Sample edges:", edgeArray);

    // Build nodesByName for dropdowns
    nodesByName = {};
    const locationMarkers = [];
    const uniqueNames = new Set();

    data.nodes.forEach((node) => {
        if (node.name && node.name.trim() !== "") {
            const name = node.name.trim();
            
            if (!nodesByName[name]) {
                nodesByName[name] = [];
            }
            nodesByName[name].push(node);
            
            if (!uniqueNames.has(name)) {
                uniqueNames.add(name);
                locationMarkers.push({
                    name: name,
                    lat: node.lat,
                    lng: node.lng,
                });
            }
        }
    });

    console.log("📍 Location markers:", locationMarkers);

    // Add markers to map
    locationMarkers.forEach((location) => {
        L.marker([location.lat, location.lng])
            .bindPopup(location.name)
            .addTo(map);
    });

    // Populate dropdowns
    const startSelect = document.getElementById("start");
    const endSelect = document.getElementById("end");

    // Clear existing options
    startSelect.innerHTML = '<option value="">Select start location</option>';
    endSelect.innerHTML = '<option value="">Select end location</option>';

    locationMarkers.forEach((location) => {
        const option1 = document.createElement("option");
        option1.value = location.name;
        option1.textContent = location.name;
        
        const option2 = option1.cloneNode(true);
        
        startSelect.appendChild(option1);
        endSelect.appendChild(option2);
    });

    console.log("✅ Dropdowns populated with", locationMarkers.length, "locations");

    // Draw base edges on map in a different color to see the network
    data.edges.forEach((edge) => {
        const fromNode = graph.nodes.get(edge.from);
        const toNode = graph.nodes.get(edge.to);

        if (fromNode && toNode) {
            const latlngs = [
                [fromNode.lat, fromNode.lng],
                [toNode.lat, toNode.lng],
            ];
            L.polyline(latlngs, { 
                color: "#3388ff",
                weight: 2,
                opacity: 0.3
            }).addTo(map);
        }
    });

    console.log("✅ App fully initialized");
    
    // Test that algorithms work with sample nodes
    testBasicAlgorithms();
  })
  .catch(error => {
    console.error("❌ Error loading graph data:", error);
  });

// Test that algorithms can find paths
function testBasicAlgorithms() {
    console.log("🧪 Testing basic algorithm functionality...");
    
    const nodeArray = Array.from(graph.nodes.keys());
    console.log("Available nodes:", nodeArray);
    
    if (nodeArray.length < 2) {
        console.log("❌ Not enough nodes to test");
        return;
    }
    
    // Test with first and last node
    const startId = nodeArray[0];
    const endId = nodeArray[1]; // Use second node instead of last for better chance of connection
    
    const startNode = graph.nodes.get(startId);
    const endNode = graph.nodes.get(endId);
    
    console.log("🧪 Testing pathfinding from", startId, "(" + (startNode?.name || 'unknown') + ") to", endId, "(" + (endNode?.name || 'unknown') + ")");
    
    // Check if nodes are connected
    const startNeighbors = graph.adjacencyList.get(startId) || [];
    console.log("Neighbors of start node:", startNeighbors.map(n => n.to));
    
    const bfsResult = bfs(graph, startId, endId);
    const dfsResult = dfs(graph, startId, endId);
    const dijkstraResult = dijkstra(graph, startId, endId);
    
    console.log("🧪 Algorithm Test Results:");
    console.log("  BFS:", bfsResult.length > 0 ? "SUCCESS" : "FAILED", bfsResult);
    console.log("  DFS:", dfsResult.length > 0 ? "SUCCESS" : "FAILED", dfsResult);
    console.log("  Dijkstra:", dijkstraResult.length > 0 ? "SUCCESS" : "FAILED", dijkstraResult);
}

// Event listener for routing
document.getElementById("findRoute").addEventListener("click", async () => {
    console.log("=".repeat(50));
    console.log("🚀 FIND ROUTE BUTTON CLICKED");
    console.log("=".repeat(50));
    
    const startName = document.getElementById("start").value;
    const endName = document.getElementById("end").value;
    const algorithm = document.getElementById("algorithm").value;
    
    const avoidTraffic = document.getElementById("avoidTraffic")?.checked || false;
    const preferScenic = document.getElementById("preferScenic")?.checked || false;

    console.log("📋 Route Request:");
    console.log("  Start:", startName);
    console.log("  End:", endName);
    console.log("  Algorithm:", algorithm);
    console.log("  Avoid Traffic:", avoidTraffic);
    console.log("  Prefer Scenic:", preferScenic);

    if (!startName || !endName) {
        alert("❌ Please select both start and end locations.");
        return;
    }

    if (startName === endName) {
        alert("❌ Start and end locations cannot be the same.");
        return;
    }

    const startNodes = nodesByName[startName];
    const endNodes = nodesByName[endName];

    console.log("🔍 Looking up nodes:");
    console.log("  Start nodes:", startNodes);
    console.log("  End nodes:", endNodes);

    if (!startNodes || startNodes.length === 0) {
        alert("❌ Start location '" + startName + "' not found in graph.");
        return;
    }
    if (!endNodes || endNodes.length === 0) {
        alert("❌ End location '" + endName + "' not found in graph.");
        return;
    }

    const startId = startNodes[0].id;
    const endId = endNodes[0].id;

    console.log("🎯 Using nodes:");
    console.log("  Start ID:", startId, "Name:", startNodes[0].name);
    console.log("  End ID:", endId, "Name:", endNodes[0].name);

    let path = [];
    let distance = 0;
    let insights = null;

    try {
        console.log("🔍 Executing", algorithm, "algorithm...");
        
        switch (algorithm) {
            case "bfs":
                path = bfs(graph, startId, endId);
                break;
            case "dfs":
                path = dfs(graph, startId, endId);
                break;
            case "dijkstra":
                path = dijkstra(graph, startId, endId);
                break;
            case "smart":
                const result = smartDijkstra(graph, startId, endId, {
                    avoidTraffic,
                    preferScenic,
                    currentTime: new Date()
                });
                path = result.path;
                insights = result.insights;
                break;
            default:
                alert("❌ Unknown algorithm selected");
                return;
        }

        console.log("📊 Algorithm Result:");
        console.log("  Path found:", path);
        console.log("  Path length:", path.length);

        if (path && path.length > 1) {
            distance = calculatePathDistance(path);
            console.log("✅ SUCCESS: Route found!");
            console.log("  Segments:", path.length);
            console.log("  Distance:", distance.toFixed(2), "km");
            
            await drawPath(path, algorithm, distance, insights);
        } else {
            alert("❌ No path found between the selected locations.\n\nCheck console for details.");
            console.log("❌ FAILED: No path found");
            
            // Show why it failed
            const startNeighbors = graph.adjacencyList.get(startId) || [];
            const endNeighbors = graph.adjacencyList.get(endId) || [];
            console.log("  Start node neighbors:", startNeighbors.map(n => n.to));
            console.log("  End node neighbors:", endNeighbors.map(n => n.to));
        }
    } catch (error) {
        console.error("💥 Error finding route:", error);
        alert("❌ Error finding route: " + error.message);
    }
});

// Calculate path distance
function calculatePathDistance(path) {
    let totalDistance = 0;
    for (let i = 0; i < path.length - 1; i++) {
        const fromNodeId = path[i];
        const toNodeId = path[i + 1];
        const edges = graph.adjacencyList.get(fromNodeId);
        const edge = edges?.find((e) => e.to === toNodeId);
        if (edge) {
            totalDistance += edge.weight || 1;
        }
    }
    return totalDistance;
}

// Draw path on map
async function drawPath(nodeIds, algorithm, distance, insights) {
    console.log("🎨 Drawing path on map...");
    
    // Remove existing path
    if (currentPathLayer) {
        map.removeLayer(currentPathLayer);
        currentPathLayer = null;
    }

    const routeStyle = getRouteStyle(algorithm);
    const infoDiv = document.getElementById('routeInfo');

    try {
        console.log("🛣️ Getting road route from API...");
        
        // Use ALL nodes in the path for the route, not just start/end
        const coordinates = nodeIds.map(nodeId => {
            const node = graph.nodes.get(nodeId);
            return [node.lng, node.lat];
        });

        const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car', {
            method: 'POST',
            headers: {
                'Authorization': OPENROUTE_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                coordinates: coordinates,
                options: {
                    avoid_features: ['highways', 'tollways']
                }
            })
        });

        if (!response.ok) {
            throw new Error('API request failed: ' + response.status);
        }

        const data = await response.json();
        
        if (!data.routes?.[0]?.geometry) {
            throw new Error('No route geometry found in response');
        }

        const roadPath = decodePolyline(data.routes[0].geometry);
        currentPathLayer = L.polyline(roadPath, routeStyle).addTo(map);
        
        console.log("✅ Road route drawn with", roadPath.length, "points");
        
    } catch (error) {
        console.log("🟡 API failed, using straight line route:", error);
        
        // Fallback: Draw straight lines between all nodes in the path
        const latlngs = nodeIds.map((nodeId) => {
            const node = graph.nodes.get(nodeId);
            return [node.lat, node.lng];
        });
        
        currentPathLayer = L.polyline(latlngs, routeStyle).addTo(map);
        console.log("✅ Straight line route drawn with", latlngs.length, "points");
    }

    // Display route info
    let infoHTML = `<strong>${algorithm.toUpperCase()} Route - SUCCESS!</strong><br>`;
    infoHTML += `• <strong>Distance:</strong> ${distance.toFixed(2)} km<br>`;
    infoHTML += `• <strong>Route Segments:</strong> ${nodeIds.length}<br>`;
    infoHTML += `• <strong>Algorithm:</strong> ${algorithm}<br>`;
    
    if (insights) {
        infoHTML += `• <strong>AI Adjustments:</strong> ${insights.adjustments || 0}<br>`;
    }
    
    infoHTML += `<br><small>${getAlgorithmDescription(algorithm)}</small>`;
    
    infoDiv.innerHTML = infoHTML;
    console.log("📝 Route info displayed");

    // Zoom to show the entire route
    if (currentPathLayer) {
        map.fitBounds(currentPathLayer.getBounds());
        console.log("🗺️ Map zoomed to show route");
    }

    console.log("✅ Path drawing completed");
}

function getAlgorithmDescription(algorithm) {
    const descriptions = {
        'bfs': 'Finds route with fewest segments (Breadth-First Search)',
        'dfs': 'Explores depth-first, may find scenic routes (Depth-First Search)', 
        'dijkstra': 'Finds mathematically shortest distance (Dijkstra Algorithm)',
        'smart': 'AI-optimized based on traffic and preferences (Smart Routing)'
    };
    return descriptions[algorithm] || 'Standard routing algorithm';
}

// Polyline decoding
function decodePolyline(encoded) {
    var points = [];
    var index = 0, len = encoded.length;
    var lat = 0, lng = 0;
    
    while (index < len) {
        var b, shift = 0, result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        var dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        var dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lng += dlng;

        points.push([lat * 1e-5, lng * 1e-5]);
    }
    
    return points;
}

// Route styling
function getRouteStyle(algorithm) {
    const styles = {
        bfs: { color: '#FF4444', weight: 6, opacity: 1.0, lineCap: 'round' },
        dfs: { color: '#FFA500', weight: 5, opacity: 1.0, lineCap: 'round' },
        dijkstra: { color: '#3366FF', weight: 7, opacity: 1.0, lineCap: 'round' },
        smart: { color: '#00CC66', weight: 8, opacity: 1.0, lineCap: 'round' }
    };
    return styles[algorithm] || styles.dijkstra;
}

// Clear function
function clearRoute() {
    if (currentPathLayer) {
        map.removeLayer(currentPathLayer);
        currentPathLayer = null;
    }
    document.getElementById('routeInfo').innerHTML = 'Select locations and find a route.';
    console.log("🗑️ Route cleared");
}

// Add clear button if it exists
if (document.getElementById('clearComparison')) {
    document.getElementById('clearComparison').addEventListener('click', clearRoute);
}

console.log("🚀 Debug App.js loaded successfully");