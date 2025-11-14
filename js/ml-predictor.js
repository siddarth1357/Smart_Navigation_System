class MLWeightPredictor {
    constructor() {
        this.trafficData = this.loadTrafficPatterns();
    }

    loadTrafficPatterns() {
        return {
            peakHours: [7, 8, 9, 10, 17, 18, 19, 20],
            moderateHours: [11, 12, 13, 14, 15, 16],
            lightHours: [21, 22, 23, 0, 1, 2, 3, 4, 5, 6]
        };
    }

    predictWeight(edge, currentTime = new Date()) {
        const baseWeight = edge.weight;
        const hour = currentTime.getHours();
        
        let trafficFactor = 1.0;
        
        if (this.trafficData.peakHours.includes(hour)) {
            trafficFactor = 1.6;
        } else if (this.trafficData.moderateHours.includes(hour)) {
            trafficFactor = 1.2;
        } else {
            trafficFactor = 0.8;
        }

        const finalWeight = baseWeight * trafficFactor;
        
        return {
            value: finalWeight,
            factors: {
                traffic: trafficFactor,
                base: baseWeight
            }
        };
    }

    isScenicLocation(nodeName) {
        const scenicKeywords = ['beach', 'park', 'temple', 'museum', 'national'];
        return scenicKeywords.some(keyword => 
            nodeName.toLowerCase().includes(keyword)
        );
    }
}