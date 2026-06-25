'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, SMAAEffect, SMAAPreset } from 'postprocessing';
import './Hyperspeed.css';

interface HyperspeedProps {
    effectOptions: any;
}

const Hyperspeed: React.FC<HyperspeedProps> = ({ effectOptions }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<any>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            console.error('Container ref is null');
            return;
        }

        // console.log('Hyperspeed mounting with options:', effectOptions);

        if (appRef.current) {
            console.log('Disposing previous app instance');
            appRef.current.dispose();
            while (container.firstChild) {
                container.removeChild(container.firstChild);
            }
        }

        try {
            // console.log('Starting Hyperspeed initialization...');

            const random = (base: any) => {
                if (Array.isArray(base)) return Math.random() * (base[1] - base[0]) + base[0];
                return Math.random() * base;
            };

            const pickRandom = (arr: any) => {
                if (Array.isArray(arr)) return arr[Math.floor(Math.random() * arr.length)];
                return arr;
            };

            function lerp(current: number, target: number, speed = 0.1, limit = 0.001) {
                let change = (target - current) * speed;
                if (Math.abs(change) < limit) {
                    change = target - current;
                }
                return change;
            }

            function resizeRendererToDisplaySize(renderer: any, setSize: any) {
                const canvas = renderer.domElement;
                const width = canvas.clientWidth;
                const height = canvas.clientHeight;
                const needResize = canvas.width !== width || canvas.height !== height;
                if (needResize) {
                    setSize(width, height, false);
                }
                return needResize;
            }

            // Distortion uniforms
            const turbulentUniforms = {
                uFreq: { value: new THREE.Vector4(4, 8, 8, 1) },
                uAmp: { value: new THREE.Vector4(25, 5, 10, 10) }
            };

            let nsin = (val: number) => Math.sin(val) * 0.5 + 0.5;

            const distortions: any = {
                turbulentDistortion: {
                    uniforms: turbulentUniforms,
                    getDistortion: `
          uniform vec4 uFreq;
          uniform vec4 uAmp;
          float nsin(float val) {
            return sin(val) * 0.5 + 0.5;
          }
          #define PI 3.14159265358979
          float getDistortionX(float progress) {
            return (
              cos(PI * progress * uFreq.r + uTime) * uAmp.r +
              pow(cos(PI * progress * uFreq.g + uTime * (uFreq.g / uFreq.r)), 2.) * uAmp.g
            );
          }
          float getDistortionY(float progress) {
            return (
              -nsin(PI * progress * uFreq.b + uTime) * uAmp.b +
              -pow(nsin(PI * progress * uFreq.a + uTime / (uFreq.b / uFreq.a)), 5.) * uAmp.a
            );
          }
          vec3 getDistortion(float progress) {
            return vec3(
              getDistortionX(progress) - getDistortionX(0.0125),
              getDistortionY(progress) - getDistortionY(0.0125),
              0.
            );
          }
        `,
                    getJS: (progress: number, time: number) => {
                        const uFreq = turbulentUniforms.uFreq.value;
                        const uAmp = turbulentUniforms.uAmp.value;
                        const getX = (p: number) =>
                            Math.cos(Math.PI * p * uFreq.x + time) * uAmp.x +
                            Math.pow(Math.cos(Math.PI * p * uFreq.y + time * (uFreq.y / uFreq.x)), 2) * uAmp.y;
                        const getY = (p: number) =>
                            -nsin(Math.PI * p * uFreq.z + time) * uAmp.z -
                            Math.pow(nsin(Math.PI * p * uFreq.w + time / (uFreq.z / uFreq.w)), 5) * uAmp.w;
                        let distortion = new THREE.Vector3(
                            getX(progress) - getX(progress + 0.007),
                            getY(progress) - getY(progress + 0.007),
                            0
                        );
                        let lookAtAmp = new THREE.Vector3(-2, -5, 0);
                        let lookAtOffset = new THREE.Vector3(0, 0, -10);
                        return distortion.multiply(lookAtAmp).add(lookAtOffset);
                    }
                }
            };

            class App {
                options: any;
                container: any;
                renderer: any;
                composer: any;
                camera: any;
                scene: any;
                fogUniforms: any;
                clock: any;
                assets: any;
                disposed: boolean;
                road: any;
                leftCarLights: any;
                rightCarLights: any;
                leftSticks: any;
                fovTarget: any;
                speedUpTarget: number;
                speedUp: number;
                timeOffset: number;
                renderPass: any;
                bloomPass: any;

                constructor(container: any, options: any = {}) {
                    // console.log('App constructor - container dimensions:', container.offsetWidth, container.offsetHeight);
                    // console.log('Options received:', options);

                    if (container.offsetWidth === 0 || container.offsetHeight === 0) {
                        // console.error('Container has zero dimensions!');
                        // throw new Error('Container must have non-zero dimensions');
                        // Graceful fallback or wait for resize? For now let's just warn
                    }

                    this.options = options;

                    // Convert distortion string to distortion object
                    if (typeof options.distortion === 'string') {
                        this.options.distortion = distortions[options.distortion];
                        // console.log('Distortion object:', this.options.distortion);
                    }

                    if (!this.options.distortion || !this.options.distortion.uniforms) {
                        console.error('Invalid distortion configuration');
                        throw new Error('Distortion must have uniforms property');
                    }

                    this.container = container;
                    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
                    this.renderer.setSize(container.offsetWidth, container.offsetHeight, false);
                    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                    this.composer = new EffectComposer(this.renderer);
                    container.append(this.renderer.domElement);

                    // console.log('Renderer created and appended, canvas size:', this.renderer.domElement.width, this.renderer.domElement.height);

                    this.camera = new THREE.PerspectiveCamera(
                        options.fov,
                        container.offsetWidth / container.offsetHeight,
                        0.1,
                        10000
                    );
                    this.camera.position.z = -5;
                    this.camera.position.y = 8;
                    this.camera.position.x = 0;

                    this.scene = new THREE.Scene();
                    this.scene.background = null;

                    let fog = new THREE.Fog(options.colors.background, options.length * 0.5, options.length * 800);
                    this.scene.fog = fog;
                    this.fogUniforms = {
                        fogColor: { value: fog.color },
                        fogNear: { value: fog.near },
                        fogFar: { value: fog.far }
                    };

                    this.clock = new THREE.Clock();
                    this.assets = {};
                    this.disposed = false;

                    this.road = new Road(this, options);
                    this.leftCarLights = new CarLights(
                        this,
                        options,
                        options.colors.leftCars,
                        options.movingAwaySpeed,
                        new THREE.Vector2(0, 1 - options.carLightsFade)
                    );
                    this.rightCarLights = new CarLights(
                        this,
                        options,
                        options.colors.rightCars,
                        options.movingCloserSpeed,
                        new THREE.Vector2(1, 0 + options.carLightsFade)
                    );
                    this.leftSticks = new LightsSticks(this, options);

                    this.fovTarget = options.fov;
                    this.speedUpTarget = 0;
                    this.speedUp = 0;
                    this.timeOffset = 0;

                    this.tick = this.tick.bind(this);
                    this.init = this.init.bind(this);
                    this.setSize = this.setSize.bind(this);
                    this.onMouseDown = this.onMouseDown.bind(this);
                    this.onMouseUp = this.onMouseUp.bind(this);

                    window.addEventListener('resize', this.onWindowResize.bind(this));
                }

                onWindowResize() {
                    if (!this.container) return;
                    const width = this.container.offsetWidth;
                    const height = this.container.offsetHeight;
                    this.renderer.setSize(width, height);
                    this.camera.aspect = width / height;
                    this.camera.updateProjectionMatrix();
                    this.composer.setSize(width, height);
                }

                initPasses() {
                    this.renderPass = new RenderPass(this.scene, this.camera);
                    this.bloomPass = new EffectPass(
                        this.camera,
                        new BloomEffect({
                            luminanceThreshold: 0.5,
                            luminanceSmoothing: 0.1,
                            intensity: 0.2,
                            resolutionScale: 1
                        })
                    );
                    const smaaPass = new EffectPass(
                        this.camera,
                        new SMAAEffect({ preset: SMAAPreset.MEDIUM })
                    );

                    this.renderPass.renderToScreen = false;
                    this.bloomPass.renderToScreen = false;
                    smaaPass.renderToScreen = true;

                    this.composer.addPass(this.renderPass);
                    this.composer.addPass(this.bloomPass);
                    this.composer.addPass(smaaPass);
                }

                init() {
                    this.initPasses();
                    const options = this.options;

                    this.road.init();
                    this.leftCarLights.init();
                    this.leftCarLights.mesh.position.setX(-options.roadWidth / 2 - options.islandWidth / 2);
                    this.rightCarLights.init();
                    this.rightCarLights.mesh.position.setX(options.roadWidth / 2 + options.islandWidth / 2);
                    this.leftSticks.init();
                    this.leftSticks.mesh.position.setX(-(options.roadWidth + options.islandWidth / 2));

                    // Add event listeners to window instead of container
                    window.addEventListener('mousedown', this.onMouseDown);
                    window.addEventListener('mouseup', this.onMouseUp);
                    window.addEventListener('mouseleave', this.onMouseUp);
                    window.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
                    window.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: true });
                    window.addEventListener('touchcancel', this.onTouchEnd.bind(this), { passive: true });

                    // console.log('Event listeners attached to window');
                    this.tick();
                }

                onMouseDown(ev: any) {
                    // console.log('Mouse down - speeding up!');
                    if (this.options.onSpeedUp) this.options.onSpeedUp(ev);
                    this.fovTarget = this.options.fovSpeedUp;
                    this.speedUpTarget = this.options.speedUp;
                }

                onMouseUp(ev: any) {
                    // console.log('Mouse up - slowing down!');
                    if (this.options.onSlowDown) this.options.onSlowDown(ev);
                    this.fovTarget = this.options.fov;
                    this.speedUpTarget = 0;
                }

                onTouchStart(ev: any) {
                    // console.log('Touch start - speeding up!');
                    if (this.options.onSpeedUp) this.options.onSpeedUp(ev);
                    this.fovTarget = this.options.fovSpeedUp;
                    this.speedUpTarget = this.options.speedUp;
                }

                onTouchEnd(ev: any) {
                    // console.log('Touch end - slowing down!');
                    if (this.options.onSlowDown) this.options.onSlowDown(ev);
                    this.fovTarget = this.options.fov;
                    this.speedUpTarget = 0;
                }

                update(delta: any) {
                    let lerpPercentage = Math.exp(-(-60 * Math.log2(1 - 0.1)) * delta);
                    this.speedUp += lerp(this.speedUp, this.speedUpTarget, lerpPercentage, 0.00001);
                    this.timeOffset += this.speedUp * delta;

                    let time = this.clock.elapsedTime + this.timeOffset;

                    this.rightCarLights.update(time);
                    this.leftCarLights.update(time);
                    this.leftSticks.update(time);
                    this.road.update(time);

                    let updateCamera = false;
                    let fovChange = lerp(this.camera.fov, this.fovTarget, lerpPercentage);
                    if (fovChange !== 0) {
                        this.camera.fov += fovChange * delta * 6;
                        updateCamera = true;
                    }

                    if (this.options.distortion.getJS) {
                        const distortion = this.options.distortion.getJS(0.025, time);
                        this.camera.lookAt(
                            new THREE.Vector3(
                                this.camera.position.x + distortion.x,
                                this.camera.position.y + distortion.y,
                                this.camera.position.z + distortion.z
                            )
                        );
                        updateCamera = true;
                    }

                    if (updateCamera) {
                        this.camera.updateProjectionMatrix();
                    }
                }

                render(delta: any) {
                    this.composer.render(delta);
                }

                dispose() {
                    this.disposed = true;
                    if (this.renderer) this.renderer.dispose();
                    if (this.composer) this.composer.dispose();
                    if (this.scene) this.scene.clear();
                    window.removeEventListener('resize', this.onWindowResize.bind(this));
                    window.removeEventListener('mousedown', this.onMouseDown);
                    window.removeEventListener('mouseup', this.onMouseUp);
                    window.removeEventListener('mouseleave', this.onMouseUp);
                    // window.removeEventListener('touchstart', this.onTouchStart);
                    // window.removeEventListener('touchend', this.onTouchEnd);
                    // window.removeEventListener('touchcancel', this.onTouchEnd);
                }

                setSize(width: any, height: any, updateStyles: any) {
                    this.composer.setSize(width, height, updateStyles);
                }

                tick() {
                    if (this.disposed || !this) return;
                    if (resizeRendererToDisplaySize(this.renderer, this.setSize)) {
                        const canvas = this.renderer.domElement;
                        this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
                        this.camera.updateProjectionMatrix();
                    }
                    const delta = this.clock.getDelta();
                    this.render(delta);
                    this.update(delta);
                    requestAnimationFrame(this.tick);
                }
            }

            // CarLights, LightsSticks, and Road classes with shaders
            class CarLights {
                webgl: any;
                options: any;
                colors: any;
                speed: any;
                fade: any;
                mesh: any;
                constructor(webgl: any, options: any, colors: any, speed: any, fade: any) {
                    this.webgl = webgl;
                    this.options = options;
                    this.colors = colors;
                    this.speed = speed;
                    this.fade = fade;
                }

                init() {
                    const options = this.options;
                    let curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1));
                    let geometry = new THREE.TubeGeometry(curve, 40, 1, 8, false);
                    let instanced = new THREE.InstancedBufferGeometry().copy(geometry as any);
                    instanced.instanceCount = options.lightPairsPerRoadWay * 2;

                    let laneWidth = options.roadWidth / options.lanesPerRoad;
                    let aOffset = [];
                    let aMetrics = [];
                    let aColor = [];
                    let colors = this.colors;

                    if (Array.isArray(colors)) {
                        colors = colors.map(c => new THREE.Color(c));
                    } else {
                        colors = new THREE.Color(colors);
                    }

                    for (let i = 0; i < options.lightPairsPerRoadWay; i++) {
                        let radius = random(options.carLightsRadius);
                        let length = random(options.carLightsLength);
                        let speed = random(this.speed);
                        let carLane = i % options.lanesPerRoad;
                        let laneX = carLane * laneWidth - options.roadWidth / 2 + laneWidth / 2;
                        let carWidth = random(options.carWidthPercentage) * laneWidth;
                        let carShiftX = random(options.carShiftX) * laneWidth;
                        laneX += carShiftX;
                        let offsetY = random(options.carFloorSeparation) + radius * 1.3;
                        let offsetZ = -random(options.length);

                        aOffset.push(laneX - carWidth / 2, offsetY, offsetZ);
                        aOffset.push(laneX + carWidth / 2, offsetY, offsetZ);
                        aMetrics.push(radius, length, speed);
                        aMetrics.push(radius, length, speed);

                        let color = pickRandom(colors);
                        aColor.push(color.r, color.g, color.b);
                        aColor.push(color.r, color.g, color.b);
                    }

                    instanced.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 3, false));
                    instanced.setAttribute('aMetrics', new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 3, false));
                    instanced.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false));

                    let material = new THREE.ShaderMaterial({
                        fragmentShader: `
            #define USE_FOG;
            ${THREE.ShaderChunk['fog_pars_fragment']}
            varying vec3 vColor;
            varying vec2 vUv;
            uniform vec2 uFade;
            void main() {
              vec3 color = vec3(vColor);
              float alpha = smoothstep(uFade.x, uFade.y, vUv.x);
              gl_FragColor = vec4(color, alpha);
              if (gl_FragColor.a < 0.0001) discard;
              ${THREE.ShaderChunk['fog_fragment']}
            }
          `,
                        vertexShader: `
            #define USE_FOG;
            ${THREE.ShaderChunk['fog_pars_vertex']}
            attribute vec3 aOffset;
            attribute vec3 aMetrics;
            attribute vec3 aColor;
            uniform float uTravelLength;
            uniform float uTime;
            varying vec2 vUv;
            varying vec3 vColor;
            #include <getDistortion_vertex>
            void main() {
              vec3 transformed = position.xyz;
              float radius = aMetrics.r;
              float myLength = aMetrics.g;
              float speed = aMetrics.b;
              transformed.xy *= radius;
              transformed.z *= myLength;
              transformed.z += myLength - mod(uTime * speed + aOffset.z, uTravelLength);
              transformed.xy += aOffset.xy;
              float progress = abs(transformed.z / uTravelLength);
              transformed.xyz += getDistortion(progress);
              vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
              gl_Position = projectionMatrix * mvPosition;
              vUv = uv;
              vColor = aColor;
              ${THREE.ShaderChunk['fog_vertex']}
            }
          `,
                        transparent: true,
                        uniforms: Object.assign(
                            {
                                uTime: { value: 0 },
                                uTravelLength: { value: options.length },
                                uFade: { value: this.fade }
                            },
                            this.webgl.fogUniforms,
                            options.distortion.uniforms
                        )
                    });

                    material.onBeforeCompile = (shader: any) => {
                        shader.vertexShader = shader.vertexShader.replace(
                            '#include <getDistortion_vertex>',
                            options.distortion.getDistortion
                        );
                    };

                    let mesh = new THREE.Mesh(instanced, material);
                    mesh.frustumCulled = false;
                    this.webgl.scene.add(mesh);
                    this.mesh = mesh;
                }

                update(time: any) {
                    this.mesh.material.uniforms.uTime.value = time;
                }
            }

            class LightsSticks {
                webgl: any;
                options: any;
                mesh: any;
                constructor(webgl: any, options: any) {
                    this.webgl = webgl;
                    this.options = options;
                }

                init() {
                    const options = this.options;
                    const geometry = new THREE.PlaneGeometry(1, 1);
                    let instanced = new THREE.InstancedBufferGeometry().copy(geometry as any);
                    let totalSticks = options.totalSideLightSticks;
                    instanced.instanceCount = totalSticks;

                    let stickoffset = options.length / (totalSticks - 1);
                    const aOffset = [];
                    const aColor = [];
                    const aMetrics = [];
                    let colors = options.colors.sticks;

                    if (Array.isArray(colors)) {
                        colors = colors.map(c => new THREE.Color(c));
                    } else {
                        colors = new THREE.Color(colors);
                    }

                    for (let i = 0; i < totalSticks; i++) {
                        let width = random(options.lightStickWidth);
                        let height = random(options.lightStickHeight);
                        aOffset.push((i - 1) * stickoffset * 2 + stickoffset * Math.random());
                        let color = pickRandom(colors);
                        aColor.push(color.r, color.g, color.b);
                        aMetrics.push(width, height);
                    }

                    instanced.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 1, false));
                    instanced.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false));
                    instanced.setAttribute('aMetrics', new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 2, false));

                    const material = new THREE.ShaderMaterial({
                        fragmentShader: `
            #define USE_FOG;
            ${THREE.ShaderChunk['fog_pars_fragment']}
            varying vec3 vColor;
            void main() {
              vec3 color = vec3(vColor);
              gl_FragColor = vec4(color, 1.);
              ${THREE.ShaderChunk['fog_fragment']}
            }
          `,
                        vertexShader: `
            #define USE_FOG;
            ${THREE.ShaderChunk['fog_pars_vertex']}
            attribute float aOffset;
            attribute vec3 aColor;
            attribute vec2 aMetrics;
            uniform float uTravelLength;
            uniform float uTime;
            varying vec3 vColor;
            mat4 rotationY(in float angle) {
              return mat4(
                cos(angle), 0, sin(angle), 0,
                0, 1.0, 0, 0,
                -sin(angle), 0, cos(angle), 0,
                0, 0, 0, 1
              );
            }
            #include <getDistortion_vertex>
            void main() {
              vec3 transformed = position.xyz;
              float width = aMetrics.x;
              float height = aMetrics.y;
              transformed.xy *= vec2(width, height);
              float time = mod(uTime * 60. * 2. + aOffset, uTravelLength);
              transformed = (rotationY(3.14/2.) * vec4(transformed, 1.)).xyz;
              transformed.z += -uTravelLength + time;
              float progress = abs(transformed.z / uTravelLength);
              transformed.xyz += getDistortion(progress);
              transformed.y += height / 2.;
              transformed.x += -width / 2.;
              vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
              gl_Position = projectionMatrix * mvPosition;
              vColor = aColor;
              ${THREE.ShaderChunk['fog_vertex']}
            }
          `,
                        side: THREE.DoubleSide,
                        uniforms: Object.assign(
                            {
                                uTravelLength: { value: options.length },
                                uTime: { value: 0 }
                            },
                            this.webgl.fogUniforms,
                            options.distortion.uniforms
                        )
                    });

                    material.onBeforeCompile = (shader: any) => {
                        shader.vertexShader = shader.vertexShader.replace(
                            '#include <getDistortion_vertex>',
                            options.distortion.getDistortion
                        );
                    };

                    const mesh = new THREE.Mesh(instanced, material);
                    mesh.frustumCulled = false;
                    this.webgl.scene.add(mesh);
                    this.mesh = mesh;
                }

                update(time: any) {
                    this.mesh.material.uniforms.uTime.value = time;
                }
            }

            class Road {
                webgl: any;
                options: any;
                uTime: any;
                leftRoadWay: any;
                rightRoadWay: any;
                island: any;
                constructor(webgl: any, options: any) {
                    this.webgl = webgl;
                    this.options = options;
                    this.uTime = { value: 0 };
                }

                createPlane(side: any, width: any, isRoad: any) {
                    const options = this.options;
                    let segments = 100;
                    const geometry = new THREE.PlaneGeometry(
                        isRoad ? options.roadWidth : options.islandWidth,
                        options.length,
                        20,
                        segments
                    );

                    let uniforms = {
                        uTravelLength: { value: options.length },
                        uColor: {
                            value: new THREE.Color(isRoad ? options.colors.roadColor : options.colors.islandColor)
                        },
                        uTime: this.uTime
                    };

                    const material = new THREE.ShaderMaterial({
                        fragmentShader: `
            #define USE_FOG;
            varying vec2 vUv;
            uniform vec3 uColor;
            uniform float uTime;
            ${THREE.ShaderChunk['fog_pars_fragment']}
            void main() {
              vec2 uv = vUv;
              vec3 color = vec3(uColor);
              gl_FragColor = vec4(color, 1.);
              ${THREE.ShaderChunk['fog_fragment']}
            }
          `,
                        vertexShader: `
            #define USE_FOG;
            uniform float uTime;
            ${THREE.ShaderChunk['fog_pars_vertex']}
            uniform float uTravelLength;
            varying vec2 vUv;
            #include <getDistortion_vertex>
            void main() {
              vec3 transformed = position.xyz;
              vec3 distortion = getDistortion((transformed.y + uTravelLength / 2.) / uTravelLength);
              transformed.x += distortion.x;
              transformed.z += distortion.y;
              transformed.y += -1. * distortion.z;
              vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
              gl_Position = projectionMatrix * mvPosition;
              vUv = uv;
              ${THREE.ShaderChunk['fog_vertex']}
            }
          `,
                        side: THREE.DoubleSide,
                        uniforms: Object.assign(uniforms, this.webgl.fogUniforms, options.distortion.uniforms)
                    });

                    material.onBeforeCompile = (shader: any) => {
                        shader.vertexShader = shader.vertexShader.replace(
                            '#include <getDistortion_vertex>',
                            options.distortion.getDistortion
                        );
                    };

                    const mesh = new THREE.Mesh(geometry, material);
                    mesh.rotation.x = -Math.PI / 2;
                    mesh.position.z = -options.length / 2;
                    mesh.position.x += (this.options.islandWidth / 2 + options.roadWidth / 2) * side;
                    this.webgl.scene.add(mesh);
                    return mesh;
                }

                init() {
                    this.leftRoadWay = this.createPlane(-1, this.options.roadWidth, true);
                    this.rightRoadWay = this.createPlane(1, this.options.roadWidth, true);
                    this.island = this.createPlane(0, this.options.islandWidth, false);
                }

                update(time: any) {
                    this.uTime.value = time;
                }
            }

            const myApp = new App(container, effectOptions);
            appRef.current = myApp;
            myApp.init();
            // console.log('Hyperspeed initialized successfully');

        } catch (error) {
            console.error('Hyperspeed initialization error:', error);
        }

        return () => {
            if (appRef.current) {
                appRef.current.dispose();
            }
        };
    }, [effectOptions]);

    return (
        <div ref={containerRef} style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            zIndex: 0,
            background: '#000',
            cursor: 'pointer'
        }}>
            {/* Debug indicator */}
            <div style={{
                position: 'absolute',
                top: 10,
                left: 10,
                color: 'white',
                fontSize: '12px',
                zIndex: 1000,
                background: 'rgba(0,0,0,0.5)',
                padding: '5px',
                pointerEvents: 'none',
                display: 'none' // Hidden by default in production
            }}>
                Click/Hold to Speed Up
            </div>
        </div>
    );
};

export default Hyperspeed;
