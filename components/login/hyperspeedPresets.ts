export const hyperspeedPresets = {
    one: {
        onSpeedUp: () => { },
        onSlowDown: () => { },
        distortion: 'turbulentDistortion',
        length: 400,
        roadWidth: 40,
        islandWidth: 5,
        lanesPerRoad: 12,
        fov: 120,
        fovSpeedUp: 150,
        speedUp: 10,
        carLightsFade: 0.4,
        totalSideLightSticks: 80,
        lightPairsPerRoadWay: 150,
        shoulderLinesWidthPercentage: 0.05,
        brokenLinesWidthPercentage: 0.1,
        brokenLinesLengthPercentage: 0.5,
        lightStickWidth: [0.3, 1.0],
        lightStickHeight: [2.0, 3.0],
        movingAwaySpeed: [60, 80],
        movingCloserSpeed: [-120, -160],
        carLightsLength: [400 * 0.1, 400 * 0.5],
        carLightsRadius: [0.05, 0.14],
        carWidthPercentage: [0.4, 0.6],
        carShiftX: [-0.8, 0.8],
        carFloorSeparation: [0, 5],
        colors: {
            roadColor: 0x080808,
            islandColor: 0x0a0a0a,
            background: 0x000000,
            shoulderLines: 0x131318,
            brokenLines: 0x131318,
            leftCars: [0xFF00FF, 0xD000FF, 0xFF00AA], // Neon Pinks
            rightCars: [0x00FFFF, 0x33EEFF, 0x0088FF], // Cyan/Blue
            sticks: 0x00FFFF
        }
    }
};
