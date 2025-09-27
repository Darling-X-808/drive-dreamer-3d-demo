// 全局变量
let scene, camera, renderer, controls, model;
let segmentationMode = false;
let originalMaterials = new Map();
let isAnimating = false;
let polygonCount = 0;

// 初始化Three.js场景
function init() {
    // 创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    
    // 创建相机
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(8, 4, 8);
    
    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    // 添加灯光
    setupLighting();
    
    // 添加轨道控制
    setupControls();
    
    // 加载3D模型
    loadModel();
    
    // 添加窗口大小调整监听
    window.addEventListener('resize', onWindowResize);
    
    // 添加按钮事件监听
    setupEventListeners();
}

// 设置灯光
function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
    backLight.position.set(-5, 3, -5);
    scene.add(backLight);
}

// 设置轨道控制
function setupControls() {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.maxPolarAngle = Math.PI / 2;
}

// 加载3D模型
function loadModel() {
    const loader = new THREE.GLTFLoader();
    
    loader.load(
        'models/car_model.glb',
        (gltf) => {
            model = gltf.scene;
            
            // 遍历模型所有部分，存储原始材质并计算多边形数量
            model.traverse((child) => {
                if (child.isMesh) {
                    // 存储原始材质
                    originalMaterials.set(child, child.material);
                    
                    // 计算多边形数量
                    polygonCount += child.geometry.attributes.position.count / 3;
                }
            });
            
            // 更新UI显示多边形数量
            document.getElementById('poly-count').textContent = polygonCount.toLocaleString();
            
            // 将模型添加到场景
            scene.add(model);
            
            // 隐藏加载界面
            document.getElementById('loading-screen').classList.add('hidden');
            
            console.log('3D模型加载成功！');
        },
        (progress) => {
            // 加载进度处理（可选）
            const percent = (progress.loaded / progress.total * 100).toFixed(2);
            console.log(`模型加载进度: ${percent}%`);
        },
        (error) => {
            console.error('模型加载失败:', error);
            document.getElementById('loading-screen').innerHTML = 
                '<p style="color: #e74c3c;">❌ 模型加载失败，请检查控制台错误信息</p>';
        }
    );
}

// 设置事件监听器
function setupEventListeners() {
    document.getElementById('segmentation-btn').addEventListener('click', toggleSegmentation);
    document.getElementById('reset-btn').addEventListener('click', resetCamera);
    document.getElementById('animation-btn').addEventListener('click', toggleAnimation);
}

// 切换语义分割显示
function toggleSegmentation() {
    segmentationMode = !segmentationMode;
    const button = document.getElementById('segmentation-btn');
    
    if (segmentationMode) {
        // 切换到分割模式
        button.textContent = '🎨 正常显示';
        button.style.background = 'linear-gradient(45deg, #e74c3c, #c0392b)';
        
        model.traverse((child) => {
            if (child.isMesh) {
                // 为每个部件创建随机颜色材质
                const randomColor = new THREE.Color().setHSL(Math.random(), 0.8, 0.6);
                const highlightMaterial = new THREE.MeshStandardMaterial({
                    color: randomColor,
                    metalness: 0.3,
                    roughness: 0.4,
                    emissive: randomColor.clone().multiplyScalar(0.1)
                });
                child.material = highlightMaterial;
            }
        });
    } else {
        // 切换回正常模式
        button.textContent = '🔍 语义分割显示';
        button.style.background = 'linear-gradient(45deg, #3498db, #2980b9)';
        
        model.traverse((child) => {
            if (child.isMesh) {
                child.material = originalMaterials.get(child);
            }
        });
    }
}

// 重置相机视角
function resetCamera() {
    controls.reset();
    camera.position.set(8, 4, 8);
    controls.update();
}

// 切换旋转动画
function toggleAnimation() {
    isAnimating = !isAnimating;
    const button = document.getElementById('animation-btn');
    
    if (isAnimating) {
        button.textContent = '⏹️ 停止旋转';
        button.style.background = 'linear-gradient(45deg, #e67e22, #d35400)';
    } else {
        button.textContent = '⚡ 旋转动画';
        button.style.background = 'linear-gradient(45deg, #9b59b6, #8e44ad)';
    }
}

// 窗口大小调整处理
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 动画循环
function animate() {
    requestAnimationFrame(animate);
    
    // 更新控制器
    controls.update();
    
    // 如果启用动画，旋转模型
    if (isAnimating && model) {
        model.rotation.y += 0.005;
    }
    
    // 渲染场景
    renderer.render(scene, camera);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    init();
    animate();
});