import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

document.addEventListener('DOMContentLoaded', () => {
  // Three.js 3D Interactive Background
  const container = document.getElementById('webgl-container');
  if (container) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.035);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Create 3D Floating Particles & Wireframe Geometry
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1200;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 70;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.18,
      color: 0x10b981,
      transparent: true,
      opacity: 0.8,
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Central 3D Torus Knot (Tech Node)
    const torusGeometry = new THREE.TorusKnotGeometry(7, 2.2, 128, 32);
    const torusMaterial = new THREE.MeshStandardMaterial({
      color: 0x059669,
      wireframe: true,
      roughness: 0.2,
      metalness: 0.8,
    });
    const torusKnot = new THREE.Mesh(torusGeometry, torusMaterial);
    scene.add(torusKnot);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x10b981, 2, 50);
    pointLight.position.set(10, 15, 10);
    scene.add(pointLight);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (event) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.001;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.001;
    });

    // Resize Handler
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Animation Loop
    function animate() {
      requestAnimationFrame(animate);

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      torusKnot.rotation.x += 0.003 + targetY;
      torusKnot.rotation.y += 0.005 + targetX;

      particlesMesh.rotation.y -= 0.001;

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
