class Graph {
  constructor() {
    this.nodes = new Map(); // Map of nodeId to node data
    this.adjacencyList = new Map(); // Map of nodeId to array of edges
  }

  addNode(node) {
    this.nodes.set(node.id, node);
    if (!this.adjacencyList.has(node.id)) {
      this.adjacencyList.set(node.id, []);
    }
  }

  addEdge(edge) {
    // Add edge from -> to
    if (!this.adjacencyList.has(edge.from)) {
      this.adjacencyList.set(edge.from, []);
    }
    this.adjacencyList.get(edge.from).push({
      to: edge.to,
      weight: edge.weight,
      accessible: edge.accessible ?? true
    });

    // Add reverse edge to -> from (undirected graph)
    if (!this.adjacencyList.has(edge.to)) {
      this.adjacencyList.set(edge.to, []);
    }
    this.adjacencyList.get(edge.to).push({
      to: edge.from,
      weight: edge.weight,
      accessible: edge.accessible ?? true
    });
  }
}

// ✅ CORRECT: MLGraph class defined AFTER Graph class (outside)
class MLGraph extends Graph {
    constructor() {
        super();
        this.mlPredictor = new MLWeightPredictor();
    }

    addSmartEdge(edge, useML = true) {
        if (useML) {
            const mlWeight = this.mlPredictor.predictWeight(edge);
            const smartEdge = {
                ...edge,
                weight: mlWeight.value,
                mlFactors: mlWeight.factors
            };
            this.addEdge(smartEdge);
            return smartEdge;
        } else {
            this.addEdge(edge);
            return edge;
        }
    }
}

// Create a global graph instance
const graph = new MLGraph();  // ✅ Correct

// Debug: log all nodes and their edges
window.addEventListener("load", () => {
  graph.nodes.forEach((node, nodeId) => {
    const edges = graph.adjacencyList.get(nodeId);
    console.log(`Node ID=${nodeId}, Name=${node.name}, Edges:`, edges);
  });
});