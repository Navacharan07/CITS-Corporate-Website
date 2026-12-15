
import {
  Cloud,
  ShieldCheck,
  Code2,
  Database,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  Globe,
  Headset,
  Server,
  Monitor,
  Cpu,
  Lock,
  Settings,
  Layers,
  BriefcaseBusiness,
  FolderKanban,
  Image as ImageIcon,
  PlayCircle,
  Newspaper,
  FileText,
  Upload
} from "lucide-react";

import { useState, useEffect } from "react";
import api from "./services/api";
import "./App.css";

// SERVICE ICON SELECTION
const getServiceIcon = (service) => {
  const value = `${service.service_name || ""} ${service.icon || ""}`.toLowerCase();

  if (value.includes("cloud")) return <Cloud size={30} />;
  if (value.includes("security") || value.includes("cyber")) return <ShieldCheck size={30} />;
  if (value.includes("software") || value.includes("development")) return <Code2 size={30} />;
  if (value.includes("data")) return <Database size={30} />;
  if (value.includes("server") || value.includes("infrastructure")) return <Server size={30} />;
  if (value.includes("network")) return <Globe size={30} />;
  if (value.includes("support")) return <Headset size={30} />;
  if (value.includes("monitor")) return <Monitor size={30} />;
  if (value.includes("ai") || value.includes("automation")) return <Cpu size={30} />;
  if (value.includes("management")) return <Settings size={30} />;
  if (value.includes("business")) return <BriefcaseBusiness size={30} />;
  if (value.includes("digital")) return <Layers size={30} />;
  if (value.includes("lock")) return <Lock size={30} />;

  return <Cloud size={30} />;
};

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  // SERVICES
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceError, setServiceError] = useState("");

  // PROJECTS
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState("");

  // GALLERY
  const [gallery, setGallery] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [galleryError, setGalleryError] = useState("");

  // PRESS RELEASES
  const [pressReleases, setPressReleases] = useState([]);
  const [loadingPress, setLoadingPress] = useState(true);
  const [pressError, setPressError] = useState("");

  // JOBS
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobError, setJobError] = useState("");

  // APPLICATION FORM
  const [selectedJob, setSelectedJob] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [submittingApplication, setSubmittingApplication] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  // FETCH SERVICES
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get("/admin/services/public");

        if (response.data.success) {
          setServices(response.data.services || []);
        } else {
          setServiceError("Unable to load services.");
        }
      } catch (error) {
        console.error("Services API Error:", error);
        setServiceError(
          error.response?.data?.message || "Unable to connect to services server."
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  // FETCH PROJECTS
  (() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get("/admin/projects/public");

        if (response.data.success) {
          setProjects(response.data.projects || []);
        } else {
          setProjectError("Unable to load projects.");
        }
      } catch (error) {
        console.error("Projects API Error:", error);
        setProjectError(
          error.response?.data?.message || "Unable to connect to projects server."
        );
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  // FETCH GALLERY
  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await api.get("/admin/gallery/public");

        if (response.data.success) {
          setGallery(response.data.gallery || []);
        } else {
          setGalleryError("Unable to load gallery.");
        }
      } catch (error) {
        console.error("Gallery API Error:", error);
        setGalleryError(
          error.response?.data?.message || "Unable to connect to gallery server."
        );
      } finally {
        setLoadingGallery(false);
      }
    };

    fetchGallery();
  }, []);

  // FETCH PRESS RELEASES
  useEffect(() => {
    const fetchPressReleases = async () => {
      try {
        const response = await api.get("/admin/press-releases/public");

        if (response.data.success) {
          setPressReleases(
            response.data.pressReleases ||
            response.data.press_releases ||
            []
          );
        } else {
          setPressError("Unable to load press releases.");
        }
      } catch (error) {
        console.error("Press Releases API Error:", error);
        setPressError(
          error.response?.data?.message ||
          "Unable to connect to press releases server."
        );
      } finally {
        setLoadingPress(false);
      }
    };

    fetchPressReleases();
  }, []);

  // FETCH JOB OPENINGS
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get("/admin/jobs/public");

        if (response.data.success) {
          setJobs(response.data.jobs || []);
        } else {
          setJobError("Unable to load job openings.");
        }
      } catch (error) {
        console.error("Jobs API Error:", error);
        setJobError(
          error.response?.data?.message || "Unable to connect to jobs server."
        );
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchJobs();
  }, []);

  // FORMAT DATEuseEffect
  const formatDate = (date) => {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  // SELECT JOB FOR APPLICATION
  const handleApplyClick = (jobId) => {
    setSelectedJob(String(jobId));
    setApplicationMessage("");
    setApplicationError("");
  };

  // CV FILE VALIDATION
  const handleCvChange = (event) => {
    const file = event.target.files?.[0];

    setApplicationError("");
    setApplicationMessage("");

    if (!file) {
      setCvFile(null);
      return;
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setApplicationError("Please upload your CV in PDF format.");
      event.target.value = "";
      setCvFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setApplicationError("CV file size must not exceed 5 MB.");
      event.target.value = "";
      setCvFile(null);
      return;
    }

    setCvFile(file);
  };

  // SUBMIT JOB APPLICATION
  const handleApplicationSubmit = async (event) => {
    event.preventDefault();

    setApplicationMessage("");
    setApplicationError("");

    if (!selectedJob) {
      setApplicationError("Please select a job position.");
      return;
    }

    if (!cvFile) {
      setApplicationError("Please upload your CV in PDF format.");
      return;
    }

    if (cvFile.size > 5 * 1024 * 1024) {
      setApplicationError("CV file size must not exceed 5 MB.");
      return;
    }

    const formData = new FormData();

    formData.append("job_id", selectedJob);
    formData.append("full_name", fullName.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());
    formData.append("cover_letter", coverLetter.trim());
    formData.append("cv", cvFile);

    try {
      setSubmittingApplication(true);

      const response = await api.post(
        "/candidates/apply",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setApplicationMessage(
        response.data.message || "Your application has been submitted successfully!"
      );

      setFullName("");
      setEmail("");
      setPhone("");
      setCoverLetter("");
      setSelectedJob("");
      setCvFile(null);

      event.target.reset();

    } catch (error) {
      console.error("Application Submission Error:", error);

      setApplicationError(
        error.response?.data?.message ||
        "Unable to submit your application. Please try again."
      );
    } finally {
      setSubmittingApplication(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="website">

      {/* NAVBAR */}
      <header className="navbar">
        <div className="nav-container">

          <a href="#home" className="brand" onClick={closeMenu}>
            <div className="brand-logo">C</div>
            <div>
              <h2>CITS</h2>
              <span>Cloud Infratech Solutions</span>
            </div>
          </a>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <nav className={menuOpen ? "nav-links active" : "nav-links"}>
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#about" onClick={closeMenu}>About Us</a>
            <a href="#services" onClick={closeMenu}>Services</a>
            <a href="#projects" onClick={closeMenu}>Projects</a>
            <a href="#gallery" onClick={closeMenu}>Gallery</a>
            <a href="#press-releases" onClick={closeMenu}>Press Releases</a>
            <a href="#careers" onClick={closeMenu}>Careers</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
            <a
  href="/admin/login"
  className="nav-button admin-login-button"
  onClick={closeMenu}
>
  Admin Login
</a>

          
          
          
<a href="#contact" className="nav-button" onClick={closeMenu}>
  Get In Touch <ArrowRight size={16} />
</a>
          </nav>

        </div>
      </header>

      <main>

        {/* HERO */}
        <section className="hero" id="home">
          <div className="hero-container">

            <div className="hero-content">
              <div className="hero-tag">
                <span></span>
                INNOVATION · TECHNOLOGY · GROWTH
              </div>

              <h1>
                Building a Smarter
                <span> Digital Future</span>
                for Your Business
              </h1>

              <p>
                Empowering businesses through innovative IT solutions,
                cloud infrastructure and digital transformation.
              </p>

              <div className="hero-actions">
                <a href="#services" className="primary-button">
                  Explore Our Services <ArrowRight size={18} />
                </a>

                <a href="#about" className="secondary-button">
                  Discover CITS
                </a>
              </div>

              <div className="hero-trust">
                <CheckCircle2 size={18} />
                Reliable Technology. Real Business Impact.
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-circle circle-one"></div>
              <div className="visual-circle circle-two"></div>

              <div className="technology-card">
                <div className="technology-icon">
                  <Cloud size={58} />
                </div>

                <h3>Technology That Moves You Forward</h3>
                <p>Smart infrastructure for a connected world.</p>

                <div className="technology-items">
                  <span><ShieldCheck size={17} /> Secure</span>
                  <span><Globe size={17} /> Scalable</span>
                  <span><Headset size={17} /> Reliable</span>
                </div>
              </div>

              <div className="floating-card">
                <CheckCircle2 size={21} />
                <div>
                  <strong>Innovation First</strong>
                  <small>Solutions built for tomorrow</small>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* STATS */}
        <section className="stats-section">
          <div className="stats-container">
            <div className="stat-item">
              <h2>10+</h2>
              <p>Technology Solutions</p>
            </div>
            <div className="stat-item">
              <h2>24/7</h2>
              <p>Support Mindset</p>
            </div>
            <div className="stat-item">
              <h2>100%</h2>
              <p>Commitment</p>
            </div>
            <div className="stat-item">
              <h2>∞</h2>
              <p>Possibilities</p>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section section-padding" id="about">
          <div className="section-container about-grid">

            <div className="about-visual">
              <div className="about-icon">
                <Cloud size={80} />
              </div>
              <div className="about-label">
                <strong>CITS</strong>
                <span>Technology for Tomorrow</span>
              </div>
            </div>

            <div className="about-content">
              <span className="section-label">ABOUT OUR COMPANY</span>

              <h2>
                Transforming Ideas Into
                <span> Digital Excellence</span>
              </h2>

              <p>
                Cloud Infratech Solutions (CITS) focuses on delivering
                innovative IT solutions, cloud infrastructure and
                digital transformation services to businesses.
              </p>

              <p>
                Our goal is to help organizations embrace technology,
                improve efficiency and build solutions for the future.
              </p>

              <a href="#contact" className="text-link">
                Learn More About Us <ArrowRight size={18} />
              </a>
            </div>

          </div>
        </section>

        {/* SERVICES */}
        <section className="services-section section-padding" id="services">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">WHAT WE DO</span>
              <h2>Technology Solutions That Drive Growth</h2>
              <p>
                Practical and innovative technology services
                designed around your business needs.
              </p>
            </div>

            {loadingServices && (
              <p className="service-message">Loading services...</p>
            )}

            {!loadingServices && serviceError && (
              <p className="service-message">{serviceError}</p>
            )}

            {!loadingServices && !serviceError && services.length === 0 && (
              <p className="service-message">No services are currently available.</p>
            )}

            {!loadingServices && !serviceError && services.length > 0 && (
              <div className="services-grid">
                {services.map((service) => (
                  <article className="service-card" key={service.service_id}>
                    <div className="service-icon">
                      {getServiceIcon(service)}
                    </div>

                    <h3>{service.service_name}</h3>

                    <p>
                      {service.description ||
                        "Contact CITS to learn more about this service."}
                    </p>

                    <a href="#contact">
                      Explore Service <ArrowRight size={17} />
                    </a>
                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* PROJECTS */}
        <section className="services-section section-padding" id="projects">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">OUR WORK</span>
              <h2>Projects That Create Real Impact</h2>
              <p>Explore our projects and the technologies behind them.</p>
            </div>

            {loadingProjects && (
              <p className="service-message">Loading projects...</p>
            )}

            {!loadingProjects && projectError && (
              <p className="service-message">{projectError}</p>
            )}

            {!loadingProjects && !projectError && projects.length === 0 && (
              <p className="service-message">No projects are currently available.</p>
            )}

            {!loadingProjects && !projectError && projects.length > 0 && (
              <div className="services-grid">
                {projects.map((project) => (
                  <article className="service-card" key={project.project_id}>
                    <div className="service-icon">
                      <FolderKanban size={30} />
                    </div>

                    <h3>{project.project_name}</h3>

                    <p>
                      {project.description ||
                        "Contact CITS for more information about this project."}
                    </p>

                    {project.technology && (
                      <p>
                        <strong>Technology:</strong> {project.technology}
                      </p>
                    )}

                    <p>
                      <strong>Status:</strong> {project.project_status}
                    </p>

                    <a href="#contact">
                      Enquire Now <ArrowRight size={17} />
                    </a>
                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* GALLERY */}
        <section className="services-section section-padding" id="gallery">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">OUR GALLERY</span>
              <h2>Explore Our Gallery</h2>
              <p>
                Discover our corporate activities, infrastructure
                and technology highlights.
              </p>
            </div>

            {loadingGallery && (
              <p className="service-message">Loading gallery...</p>
            )}

            {!loadingGallery && galleryError && (
              <p className="service-message">{galleryError}</p>
            )}

            {!loadingGallery && !galleryError && gallery.length === 0 && (
              <p className="service-message">No gallery items are currently available.</p>
            )}

            {!loadingGallery && !galleryError && gallery.length > 0 && (
              <div className="services-grid">
                {gallery.map((item) => (
                  <article className="service-card" key={item.gallery_id}>

                    <div className="service-icon">
                      {item.media_type === "video"
                        ? <PlayCircle size={30} />
                        : <ImageIcon size={30} />}
                    </div>

                    {item.media_type === "video" ? (
                      <video
                        controls
                        preload="metadata"
                        style={{
                          width: "100%",
                          maxHeight: "240px",
                          borderRadius: "10px",
                          objectFit: "cover"
                        }}
                      >
                        <source src={item.media_url} />
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <img
                        src={item.media_url}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "220px",
                          objectFit: "cover",
                          borderRadius: "10px"
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <h3>{item.title}</h3>
                    <p>{item.description || "Explore more about CITS."}</p>

                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* PRESS RELEASES */}
        <section className="services-section section-padding" id="press-releases">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">LATEST UPDATES</span>
              <h2>Press Releases & Company News</h2>
              <p>
                Stay updated with the latest announcements,
                developments and news from CITS.
              </p>
            </div>

            {loadingPress && (
              <p className="service-message">Loading press releases...</p>
            )}

            {!loadingPress && pressError && (
              <p className="service-message">{pressError}</p>
            )}

            {!loadingPress && !pressError && pressReleases.length === 0 && (
              <p className="service-message">No press releases are currently available.</p>
            )}

            {!loadingPress && !pressError && pressReleases.length > 0 && (
              <div className="services-grid">
                {pressReleases.map((item) => (
                  <article className="service-card" key={item.press_id}>

                    <div className="service-icon">
                      <Newspaper size={30} />
                    </div>

                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "220px",
                          objectFit: "cover",
                          borderRadius: "10px",
                          marginBottom: "15px"
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <p style={{ color: "#2563eb", fontWeight: "600" }}>
                      {formatDate(item.publish_date)}
                    </p>

                    <h3>{item.title}</h3>

                    <p>
                      {item.content || "Read the latest updates from CITS."}
                    </p>

                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="why-section section-padding">
          <div className="section-container why-grid">

            <div>
              <span className="section-label">WHY CHOOSE CITS</span>
              <h2>Technology With Purpose. Solutions With Impact.</h2>
              <p>
                We focus on understanding business challenges and
                delivering technology solutions that create value.
              </p>
            </div>

            <div className="why-list">
              <div>
                <CheckCircle2 />
                <span>Business-focused technology solutions</span>
              </div>
              <div>
                <CheckCircle2 />
                <span>Scalable and modern infrastructure</span>
              </div>
              <div>
                <CheckCircle2 />
                <span>Security and reliability at every step</span>
              </div>
              <div>
                <CheckCircle2 />
                <span>Continuous support and improvement</span>
              </div>
            </div>

          </div>
        </section>

        {/* CAREERS - DYNAMIC JOB OPENINGS */}
        <section className="services-section section-padding" id="careers">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">CAREERS AT CITS</span>
              <h2>Build Your Future With Us</h2>
              <p>
                Explore exciting career opportunities and become
                part of our growing technology team.
              </p>
            </div>

            {loadingJobs && (
              <p className="service-message">Loading job openings...</p>
            )}

            {!loadingJobs && jobError && (
              <p className="service-message">{jobError}</p>
            )}

            {!loadingJobs && !jobError && jobs.length === 0 && (
              <p className="service-message">No job openings are currently available.</p>
            )}

            {!loadingJobs && !jobError && jobs.length > 0 && (
              <div className="services-grid">
                {jobs.map((job) => (
                  <article className="service-card" key={job.job_id}>

                    <div className="service-icon">
                      <BriefcaseBusiness size={30} />
                    </div>

                    <h3>{job.job_title}</h3>

                    <p>
                      {job.description ||
                        "Explore this career opportunity at CITS."}
                    </p>

                    <p>
                      <strong>Department:</strong> {job.department || "Not specified"}
                    </p>

                    <p>
                      <strong>Job Type:</strong> {job.job_type || "Not specified"}
                    </p>

                    <p>
                      <strong>Location:</strong> {job.location || "Not specified"}
                    </p>

                    <p>
                      <strong>Vacancies:</strong> {job.vacancies}
                    </p>

                    {job.requirements && (
                      <p>
                        <strong>Requirements:</strong> {job.requirements}
                      </p>
                    )}

                    <a
                      href="#apply"
                      onClick={() => handleApplyClick(job.job_id)}
                    >
                      Apply Now <ArrowRight size={17} />
                    </a>

                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* APPLY NOW - APPLICATION FORM */}
        <section className="services-section section-padding" id="apply">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">JOIN OUR TEAM</span>
              <h2>Submit Your Job Application</h2>
              <p>
                Interested in working with CITS? Complete the application
                form and upload your latest CV.
              </p>
            </div>

            <div
              className="service-card"
              style={{
                maxWidth: "760px",
                margin: "0 auto",
                padding: "35px",
                textAlign: "left"
              }}
            >

              {applicationMessage && (
                <div
                  role="status"
                  style={{
                    padding: "14px",
                    marginBottom: "20px",
                    borderRadius: "8px",
                    background: "#dcfce7",
                    color: "#166534"
                  }}
                >
                  <CheckCircle2 size={18} style={{ verticalAlign: "middle" }} />{" "}
                  {applicationMessage}
                </div>
              )}

              {applicationError && (
                <div
                  role="alert"
                  style={{
                    padding: "14px",
                    marginBottom: "20px",
                    borderRadius: "8px",
                    background: "#fee2e2",
                    color: "#991b1b"
                  }}
                >
                  {applicationError}
                </div>
              )}

              <form onSubmit={handleApplicationSubmit}>

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="application-name">
                    Full Name *
                  </label>

                  <input
                    id="application-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    maxLength={150}
                    style={formInputStyle}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="application-email">
                    Email Address *
                  </label>

                  <input
                    id="application-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    maxLength={150}
                    style={formInputStyle}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="application-phone">
                    Phone Number
                  </label>

                  <input
                    id="application-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    maxLength={20}
                    style={formInputStyle}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="application-job">
                    Select Job Position *
                  </label>

                  <select
                    id="application-job"
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(e.target.value)}
                    required
                    style={formInputStyle}
                  >
                    <option value="">Select a job position</option>

                    {jobs.map((job) => (
                      <option key={job.job_id} value={job.job_id}>
                        {job.job_title}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="application-cover">
                    Cover Letter
                  </label>

                  <textarea
                    id="application-cover"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Tell us why you are interested in this position..."
                    rows={5}
                    style={{
                      ...formInputStyle,
                      resize: "vertical"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "25px" }}>
                  <label htmlFor="application-cv">
                    Upload CV / Resume (PDF only, maximum 5 MB) *
                  </label>

                  <div
                    style={{
                      border: "2px dashed #94a3b8",
                      padding: "22px",
                      borderRadius: "10px",
                      marginTop: "10px",
                      textAlign: "center"
                    }}
                  >
                    <Upload size={28} color="#2563eb" />

                    <input
                      id="application-cv"
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleCvChange}
                      required
                      style={{
                        display: "block",
                        width: "100%",
                        marginTop: "12px"
                      }}
                    />

                    {cvFile && (
                      <p style={{ marginTop: "12px" }}>
                        <FileText size={17} style={{ verticalAlign: "middle" }} />{" "}
                        {cvFile.name}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingApplication || loadingJobs || jobs.length === 0}
                  className="primary-button"
                  style={{
                    border: "none",
                    cursor: submittingApplication ? "not-allowed" : "pointer",
                    opacity: submittingApplication ? 0.7 : 1,
                    width: "100%",
                    justifyContent: "center"
                  }}
                >
                  {submittingApplication
                    ? "Submitting Application..."
                    : "Submit Application"}
                  <ArrowRight size={18} />
                </button>

                <p
                  style={{
                    fontSize: "13px",
                    color: "#64748b",
                    marginTop: "15px",
                    textAlign: "center"
                  }}
                >
                  Your CV will be securely submitted for recruitment review.
                </p>

              </form>
            </div>

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="section-container footer-grid">

          <div className="footer-brand">
            <a href="#home" className="brand footer-logo">
              <div className="brand-logo">C</div>
              <div>
                <h2>CITS</h2>
                <span>Cloud Infratech Solutions</span>
              </div>
            </a>

            <p>
              Delivering innovative technology solutions for
              a smarter and more connected future.
            </p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#services">Services</a>
            <a href="#projects">Projects</a>
            <a href="#gallery">Gallery</a>
          </div>

          <div>
            <h3>Explore</h3>
            <a href="#press-releases">Press Releases</a>
            <a href="#careers">Careers</a>
            <a href="#apply">Apply Now</a>
            <a href="#contact">Contact Us</a>
          </div>

          <div>
            <h3>Contact</h3>
            <p>Cloud Infratech Solutions</p>
            <p>Contact details will be connected here.</p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} CITS – Cloud Infratech Solutions.
            All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}

// APPLICATION FORM INPUT STYLE
const formInputStyle = {
  display: "block",
  width: "100%",
  padding: "13px 15px",
  marginTop: "8px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "15px",
  fontFamily: "inherit",
  boxSizing: "border-box",
  outline: "none",
  background: "#ffffff",
  color: "#1e293b"
};

export default App;
