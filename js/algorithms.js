// FORCEFULLY DIFFERENT ALGORITHMS - STRONG BIASES

function bfs(graph, startId, endId) {
    console.log("🟡 BFS: Finding route with ABSOLUTELY FEWEST SEGMENTS...");
    
    // BFS with path tracking to ensure fewest segments
    const queue = [{ node: startId, path: [startId], segments: 0 }];
    const visited = new Set([startId]);
    let bestPath = null;
    let minSegments = Infinity;

    while (queue.length > 0) {
        const { node, path, segments } = queue.shift();
        
        if (node === endId) {
            if (segments < minSegments) {
                minSegments = segments;
                bestPath = path;
            }
            continue; // Don't stop, find all paths to get fewest segments
        }

        const neighbors = graph.adjacencyList.get(node) || [];
        
        // STRONG BFS BIAS: Prefer nodes that are NOT scenic/coastal
        const sortedNeighbors = [...neighbors].sort((a, b) => {
            // Avoid scenic routes completely
            const aIsScenic = a.road_name?.includes('SCENIC') || a.road_name?.includes('COASTAL') || a.road_name?.includes('PARK');
            const bIsScenic = b.road_name?.includes('SCENIC') || b.road_name?.includes('COASTAL') || b.road_name?.includes('PARK');
            
            // Prefer main/direct routes
            const aIsMain = a.road_name?.includes('MAIN') || a.road_name?.includes('DIRECT') || a.road_name?.includes('CENTRAL');
            const bIsMain = b.road_name?.includes('MAIN') || b.road_name?.includes('DIRECT') || b.road_name?.includes('CENTRAL');
            
            if (aIsScenic && !bIsScenic) return 1;  // AVOID scenic
            if (!aIsScenic && bIsScenic) return -1; // PREFER non-scenic
            if (aIsMain && !bIsMain) return -1;     // PREFER main roads
            if (!aIsMain && bIsMain) return 1;      // AVOID non-main
            return 0;
        });

        sortedNeighbors.forEach((neighbor) => {
            if (!visited.has(neighbor.to)) {
                visited.add(neighbor.to);
                queue.push({
                    node: neighbor.to,
                    path: [...path, neighbor.to],
                    segments: segments + 1
                });
            }
        });
    }

    if (bestPath) {
        console.log("🟡 BFS Path (fewest segments):", bestPath.map(id => graph.nodes.get(id)?.name));
        console.log("🟡 BFS Segments:", bestPath.length - 1);
    }
    return bestPath || [];
}

function dfs(graph, startId, endId) {
    console.log("🟠 DFS: Finding LONGEST SCENIC PATH (depth-first exploration)...");
    
    const stack = [{ node: startId, path: [startId], scenicScore: 0 }];
    let bestPath = null;
    let maxScenicScore = -1;
    let maxLength = 0;

    while (stack.length > 0) {
        const { node, path, scenicScore } = stack.pop();
        
        if (node === endId) {
            // DFS BIAS: Prefer paths with higher scenic score AND longer length
            const currentScenicScore = scenicScore + (path.length * 0.1); // Bonus for longer paths
            if (currentScenicScore > maxScenicScore || 
                (currentScenicScore === maxScenicScore && path.length > maxLength)) {
                maxScenicScore = currentScenicScore;
                maxLength = path.length;
                bestPath = path;
            }
            continue; // Keep exploring to find better scenic paths
        }

        const neighbors = graph.adjacencyList.get(node) || [];
        
        // STRONG DFS BIAS: STRONGLY prefer scenic routes, avoid main roads
        const sortedNeighbors = [...neighbors].sort((a, b) => {
            const aIsScenic = a.road_name?.includes('SCENIC') || a.road_name?.includes('COASTAL') || 
                             a.road_name?.includes('PARK') || a.road_name?.includes('GARDEN') || 
                             a.road_name?.includes('VIEW') || a.road_name?.includes('RIVER');
            const bIsScenic = b.road_name?.includes('SCENIC') || b.road_name?.includes('COASTAL') || 
                             b.road_name?.includes('PARK') || b.road_name?.includes('GARDEN') || 
                             b.road_name?.includes('VIEW') || b.road_name?.includes('RIVER');
            
            const aIsMain = a.road_name?.includes('MAIN') || a.road_name?.includes('DIRECT') || 
                           a.road_name?.includes('HIGHWAY') || a.road_name?.includes('EXPRESS');
            const bIsMain = b.road_name?.includes('MAIN') || b.road_name?.includes('DIRECT') || 
                           b.road_name?.includes('HIGHWAY') || b.road_name?.includes('EXPRESS');
            
            // STRONG preference: Scenic > Non-scenic, and avoid main roads
            if (aIsScenic && !bIsScenic) return -1;
            if (!aIsScenic && bIsScenic) return 1;
            if (aIsMain && !bIsMain) return 1;   // AVOID main roads
            if (!aIsMain && bIsMain) return -1;  // PREFER non-main roads
            
            // If same type, prefer longer road names (more descriptive)
            const aNameLength = a.road_name?.length || 0;
            const bNameLength = b.road_name?.length || 0;
            return bNameLength - aNameLength;
        });

        // Reverse to process scenic routes first (DFS behavior)
        sortedNeighbors.reverse().forEach((neighbor) => {
            if (!path.includes(neighbor.to)) { // Allow revisiting for longer paths
                let newScenicScore = scenicScore;
                if (neighbor.road_name?.includes('SCENIC') || neighbor.road_name?.includes('COASTAL')) {
                    newScenicScore += 10; // Big bonus for scenic routes
                }
                if (neighbor.road_name?.includes('PARK') || neighbor.road_name?.includes('GARDEN')) {
                    newScenicScore += 5; // Good bonus for parks/gardens
                }
                
                stack.push({
                    node: neighbor.to,
                    path: [...path, neighbor.to],
                    scenicScore: newScenicScore
                });
            }
        });
    }

    if (bestPath) {
        console.log("🟠 DFS Path (scenic exploration):", bestPath.map(id => graph.nodes.get(id)?.name));
        console.log("🟠 DFS Scenic Score:", maxScenicScore, "Length:", bestPath.length);
    }
    return bestPath || [];
}

// Dijkstra's Algorithm - PURE shortest distance
class MinPriorityQueue {
    constructor() {
        this.queue = [];
    }

    enqueue(element, priority) {
        this.queue.push({ element, priority });
        this.queue.sort((a, b) => a.priority - b.priority);
    }

    dequeue() {
        return this.queue.shift();
    }

    isEmpty() {
        return this.queue.length === 0;
    }
}

function dijkstra(graph, startId, endId, criteria = "distance", accessibility = true) {
    console.log("🔵 Dijkstra: Finding ABSOLUTE SHORTEST DISTANCE (ignoring everything else)...");
    
    const distances = {};
    const previous = {};
    const pq = new MinPriorityQueue();

    graph.nodes.forEach((node, nodeId) => {
        distances[nodeId] = Infinity;
        previous[nodeId] = null;
    });

    distances[startId] = 0;
    pq.enqueue(startId, 0);

    while (!pq.isEmpty()) {
        const { element: currentId, priority: currentDist } = pq.dequeue();

        if (currentId === endId) {
            break;
        }

        if (currentDist > distances[currentId]) continue;

        const neighbors = graph.adjacencyList.get(currentId) || [];
        
        // DIJKSTRA: NO BIASES - Pure distance calculation
        neighbors.forEach((neighbor) => {
            if (accessibility && !neighbor.accessible) {
                return;
            }

            const weight = neighbor.weight; // Use actual distance only
            const alt = distances[currentId] + weight;
            
            if (alt < distances[neighbor.to]) {
                distances[neighbor.to] = alt;
                previous[neighbor.to] = currentId;
                pq.enqueue(neighbor.to, alt);
            }
        });
    }

    // Reconstruct path
    const path = [];
    let currentNode = endId;
    while (currentNode !== undefined && currentNode !== startId) {
        path.unshift(currentNode);
        currentNode = previous[currentNode];
    }
    if (currentNode === startId) {
        path.unshift(startId);
    } else {
        return [];
    }

    console.log("🔵 Dijkstra Path (shortest distance):", path.map(id => graph.nodes.get(id)?.name));
    console.log("🔵 Dijkstra Distance:", distances[endId]);
    return path;
}

// AI Smart Routing - STRONG preference-based routing
function smartDijkstra(graph, startId, endId, preferences) {
    console.log("🟢 AI Smart: STRONG preference-based routing...");
    
    const distances = {};
    const previous = {};
    const pq = new MinPriorityQueue();

    graph.nodes.forEach((node, nodeId) => {
        distances[nodeId] = Infinity;
        previous[nodeId] = null;
    });

    distances[startId] = 0;
    pq.enqueue(startId, 0);

    let insights = {
        trafficAvoided: 0,
        scenicRoutesChosen: 0,
        quickRoutesUsed: 0
    };

    while (!pq.isEmpty()) {
        const { element: currentId, priority: currentDist } = pq.dequeue();

        if (currentId === endId) {
            break;
        }

        if (currentDist > distances[currentId]) continue;

        const neighbors = graph.adjacencyList.get(currentId) || [];
        
        for (const neighbor of neighbors) {
            let weight = neighbor.weight;
            
            // STRONG AI BIASES
            if (preferences.avoidTraffic) {
                // HEAVY penalties for potential traffic
                if (neighbor.road_name?.includes('CENTRAL') || neighbor.road_name?.includes('BUSY') || 
                    neighbor.road_name?.includes('MARKET') || neighbor.road_name?.includes('COMMERCIAL')) {
                    weight *= 3.0; // VERY heavy traffic penalty
                    insights.trafficAvoided++;
                } else if (neighbor.road_name?.includes('EXPRESS') || neighbor.road_name?.includes('BYPASS')) {
                    weight *= 0.4; // STRONG preference for express routes
                    insights.quickRoutesUsed++;
                }
            }
            
            if (preferences.preferScenic) {
                // STRONG bonuses for scenic routes
                if (neighbor.road_name?.includes('SCENIC') || neighbor.road_name?.includes('COASTAL')) {
                    weight *= 0.3; // VERY strong scenic preference
                    insights.scenicRoutesChosen++;
                } else if (neighbor.road_name?.includes('PARK') || neighbor.road_name?.includes('GARDEN')) {
                    weight *= 0.6; // Strong preference for parks
                    insights.scenicRoutesChosen++;
                }
            }
            
            // AI Intelligence: Balance between distance and preferences
            if (!preferences.preferScenic && neighbor.weight > 15) {
                weight *= 1.2; // Slight penalty for very long segments if not scenic mode
            }

            const newDistance = distances[currentId] + weight;
            
            if (newDistance < distances[neighbor.to]) {
                distances[neighbor.to] = newDistance;
                previous[neighbor.to] = currentId;
                pq.enqueue(neighbor.to, newDistance);
            }
        }
    }

    const path = [];
    let currentNode = endId;
    
    while (currentNode !== null && currentNode !== undefined) {
        path.unshift(currentNode);
        currentNode = previous[currentNode];
        if (currentNode === startId) {
            path.unshift(startId);
            break;
        }
    }

    if (path[0] !== startId) {
        console.log("❌ No path found in AI routing");
        return { path: [], distance: Infinity, insights };
    }

    console.log("🟢 AI Smart Path (intelligent routing):", path.map(id => graph.nodes.get(id)?.name));
    console.log("🟢 AI Distance:", distances[endId]);
    return {
        path,
        distance: distances[endId],
        insights
    };
}

// Export for Node.js or browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { bfs, dfs, dijkstra, smartDijkstra, MinPriorityQueue };
}