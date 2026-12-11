import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

document.addEventListener('DOMContentLoaded', () => {
  // Smooth page sliding transition on internal link clicks
  document.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href.endsWith('.html') || href === 'index.html') && !href.startsWith('http') && !href.startsWith('#')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        document.body.classList.add('fade-out');
        setTimeout(() => {
          window.location.href = href;
        }, 280);
      });
    }
  });

  const container = document.getElementById('webgl-container');
  if (container) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.02);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 22;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Subtle Light Theme Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 500;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 50;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.12,
      color: 0x059669,
      transparent: true,
      opacity: 0.35,
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // --- PROCEDURAL 3D BEACON MODEL ---
    const beaconGroup = new THREE.Group();

    const bodyWidth = 10;
    const bodyHeight = 10;
    const bodyDepth = 1.4;
    const radius = 2.5;

    const shape = new THREE.Shape();
    const x = -bodyWidth / 2;
    const y = -bodyHeight / 2;
    const width = bodyWidth;
    const height = bodyHeight;

    shape.moveTo(x, y + radius);
    shape.lineTo(x, y + height - radius);
    shape.quadraticCurveTo(x, y + height, x + radius, y + height);
    shape.lineTo(x + width - radius, y + height);
    shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);
    shape.lineTo(x + width, y + radius);
    shape.quadraticCurveTo(x + width, y, x + width - radius, y);
    shape.lineTo(x + radius, y);
    shape.quadraticCurveTo(x, y, x, y + radius);

    // Lanyard hole cutout
    const holePath = new THREE.Path();
    const holeX = bodyWidth / 2 - 1.8;
    const holeY = bodyHeight / 2 - 1.8;
    const holeRadius = 0.9;
    holePath.absarc(holeX, holeY, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(holePath);

    const extrudeSettings = {
      depth: bodyDepth,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.3,
      bevelThickness: 0.3
    };

    const bodyGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    bodyGeometry.center();

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.3,
      clearcoat: 0.5,
      clearcoatRoughness: 0.15,
    });

    const beaconBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
    beaconBody.castShadow = true;
    beaconBody.receiveShadow = true;
    beaconGroup.add(beaconBody);

    // Speaker Grille Dots
    const dotMaterial = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.4,
    });

    const grilleGroup = new THREE.Group();
    const rows = 5;
    const cols = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r === 0 && c > 5) continue;
        const dotGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16);
        dotGeo.rotateX(Math.PI / 2);
        const dot = new THREE.Mesh(dotGeo, dotMaterial);
        dot.position.set(-3.2 + c * 0.55, 3.2 - r * 0.55, bodyDepth / 2 + 0.28);
        grilleGroup.add(dot);
      }
    }
    beaconGroup.add(grilleGroup);

    // Circular Action Button
    const buttonOuterGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.25, 32);
    buttonOuterGeo.rotateX(Math.PI / 2);
    const buttonOuterMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.3,
    });
    const buttonOuter = new THREE.Mesh(buttonOuterGeo, buttonOuterMat);
    buttonOuter.position.set(2.2, -2.2, bodyDepth / 2 + 0.25);

    const buttonInnerGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.3, 32);
    buttonInnerGeo.rotateX(Math.PI / 2);
    const buttonInnerMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.3,
    });
    const buttonInner = new THREE.Mesh(buttonInnerGeo, buttonInnerMat);
    buttonInner.position.set(2.2, -2.2, bodyDepth / 2 + 0.3);

    beaconGroup.add(buttonOuter);
    beaconGroup.add(buttonInner);

    beaconGroup.rotation.x = 0.25;
    beaconGroup.rotation.y = -0.35;
    scene.add(beaconGroup);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x059669, 1.6);
    directionalLight.position.set(15, 25, 15);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x10b981, 1.0, 30);
    pointLight.position.set(-15, -10, 10);
    scene.add(pointLight);

    // Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (event) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.0018;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.0018;
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
      requestAnimationFrame(animate);

      targetX += (mouseX - targetX) * 0.06;
      targetY += (mouseY - targetY) * 0.06;

      beaconGroup.rotation.y = -0.35 + targetX * 4;
      beaconGroup.rotation.x = 0.25 - targetY * 4;
      beaconGroup.position.x = targetX * 5;
      beaconGroup.position.y = -targetY * 5;

      particlesMesh.rotation.y -= 0.0008;

      renderer.render(scene, camera);
    }
    animate();
  }

  // Service Tabs Logic
  const serviceData = {
    indoor: {
      title: 'Indoor Spatial Intelligence Solutions',
      items: [
        { title: 'Indoor Wayfinding Map Maintenance', desc: 'Continuous updates, verification, and maintenance of digital indoor maps for precise navigation.' },
        { title: 'GeoJSON Data Processing & Management', desc: 'Structuring, converting, and optimizing spatial vector data for seamless rendering and querying.' },
        { title: 'Venue Graphic Asset Integration', desc: 'Integrating floor plans, POIs, and custom graphical assets into spatial applications.' },
        { title: 'GIS Data Conversion & Standardization', desc: 'Standardizing disparate geospatial formats into production-ready spatial intelligence pipelines.' }
      ]
    },
    cloud: {
      title: 'Cloud Solutions',
      items: [
        { title: 'AWS Infrastructure Services', desc: 'Architecting, deploying, and managing robust AWS cloud environments for high availability and performance.' },
        { title: 'Microsoft Azure Services', desc: 'Enterprise-grade cloud orchestration, migration, and management on Microsoft Azure.' }
      ]
    },
    monitoring: {
      title: 'Monitoring & Ticketing Solutions',
      items: [
        { title: 'Splunk Integration for Real-Time Monitoring', desc: 'Setting up advanced dashboards, logs indexing, and real-time observability pipelines.' },
        { title: 'Agile Workflow Management with JIRA', desc: 'Configuring custom boards, workflows, and issue tracking automation in JIRA.' },
        { title: 'ServiceNOW Ticketing System Automation', desc: 'Automating IT service management, incident routing, and request workflows in ServiceNOW.' }
      ]
    },
    agile: {
      title: 'Agile Delivery Framework',
      items: [
        { title: 'Incremental Project Planning', desc: 'Breaking down complex enterprise roadmaps into actionable, milestone-driven sprints.' },
        { title: 'Sprint Planning & Execution', desc: 'Facilitating rigorous sprint planning sessions and maintaining velocity tracking.' },
        { title: 'Daily Standups & Coordination', desc: 'Streamlining cross-functional alignment and unblocking development teams.' },
        { title: 'Sprint Reviews & Retrospectives', desc: 'Evaluating deliverables and continuously refining engineering processes.' }
      ]
    },
    security: {
      title: 'Security & Compliance Benefits',
      items: [
        { title: 'Scalable, Secure Cloud Architecture', desc: 'Designing zero-trust, resilient cloud perimeters adhering to global security benchmarks.' },
        { title: 'End-to-End Data Encryption Compliance', desc: 'Implementing robust encryption protocols in transit and at rest for sensitive workloads.' },
        { title: 'Backup & Recovery Without Third-Party Tools', desc: 'Automated native snapshotting, replication, and disaster recovery architectures.' }
      ]
    }
  };

  const tabs = document.querySelectorAll('.service-tab');
  const serviceTitle = document.getElementById('service-title');
  const serviceGrid = document.getElementById('service-grid');

  if (tabs.length > 0 && serviceTitle && serviceGrid) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const key = tab.getAttribute('data-tab');
        const data = serviceData[key];
        if (data) {
          serviceTitle.textContent = data.title;
          serviceGrid.innerHTML = data.items.map(item => `
            <div class="sub-service-item">
              <h4>${item.title}</h4>
              <p>${item.desc}</p>
            </div>
          `).join('');
        }
      });
    });
  }

  // Contact Form Submission
  const contactForm = document.getElementById('contact-form-element');
  const contactSuccess = document.getElementById('contact-success');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactForm.style.display = 'none';
      contactSuccess.style.display = 'block';
    });
  }
});
