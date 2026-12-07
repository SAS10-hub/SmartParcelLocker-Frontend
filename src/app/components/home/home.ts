/* ---------- Hero ---------- */
.hero {
  background: #0f1b3d;              /* dark navy */
  color: #ffffff;
  padding: 4.5rem 0;
}

.hero-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 2rem;
  padding: 0.3rem 0.9rem;
  font-size: 0.85rem;
  margin-bottom: 1.25rem;
}

.hero-title {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1rem;
}

.highlight {
  color: #ffc107;                   /* Bootstrap warning yellow */
}

.hero-text {
  font-size: 1.15rem;
  color: #c9d2ea;
  margin-bottom: 1.75rem;
  max-width: 34rem;
}

.hero-points {
  list-style: none;
  padding: 0;
  margin: 0;
  color: #c9d2ea;
}

.hero-points li {
  margin-bottom: 0.4rem;
}

.hero-points li::before {
  content: "\2713";                 /* tick mark */
  color: #ffc107;
  font-weight: bold;
  margin-right: 0.6rem;
}

/* ---------- Locker bank picture ---------- */
.locker-bank {
  background: #1c2b57;
  border-radius: 1rem;
  padding: 1.25rem;
  max-width: 26rem;
  margin-left: auto;
  box-shadow: 0 1.5rem 3rem rgba(0, 0, 0, 0.35);
}

.locker-screen {
  background: #0a1128;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: monospace;
}

.screen-label {
  font-size: 0.75rem;
  color: #8a96b8;
}

.screen-code {
  color: #4ade80;                   /* green "digital" numbers */
  font-size: 1.2rem;
  letter-spacing: 0.15rem;
}

.locker-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.door {
  position: relative;
  background: #e8ecf6;
  border-radius: 0.4rem;
}

/* small handle on every door */
.door::after {
  content: "";
  position: absolute;
  right: 0.5rem;
  top: 50%;
  width: 0.3rem;
  height: 1.2rem;
  margin-top: -0.6rem;
  background: #9aa6c4;
  border-radius: 0.2rem;
}

.door.small  { height: 3.5rem; }
.door.medium { height: 5.5rem; }
.door.large  { height: 7rem; grid-column: span 2; }

/* the open door with a parcel inside */
.door.open {
  background: #0a1128;
  border: 2px solid #ffc107;
  display: flex;
  align-items: center;
  justify-content: center;
}

.door.open::after {
  display: none;
}

.parcel {
  position: relative;
  width: 2.6rem;
  height: 2rem;
  background: #c98a4b;              /* cardboard */
  border-radius: 0.2rem;
}

.parcel::before {                   /* tape */
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 0.4rem;
  margin-left: -0.2rem;
  background: #e9c28f;
}

/* ---------- Section headings ---------- */
.eyebrow {
  color: #0d6efd;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08rem;
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.section-title {
  font-weight: 700;
}

/* ---------- How it works ---------- */
.how {
  background: #ffffff;
}

.steps {
  position: relative;
}

/* dashed line joining the three numbers (only on wider screens) */
@media (min-width: 768px) {
  .steps::before {
    content: "";
    position: absolute;
    top: 1.75rem;
    left: 17%;
    right: 17%;
    border-top: 2px dashed #c7d2fe;
  }
}

.step-number {
  position: relative;               /* sits on top of the dashed line */
  width: 3.5rem;
  height: 3.5rem;
  margin: 0 auto 1rem;
  border-radius: 50%;
  background: #0d6efd;
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 0.5rem #ffffff;  /* white ring hides the line behind */
}

/* ---------- Locker sizes ---------- */
.size-card {
  background: #ffffff;
  border-radius: 0.75rem;
  padding: 1.75rem;
  height: 100%;
  text-align: center;
  box-shadow: 0 0.25rem 1rem rgba(15, 27, 61, 0.06);
}

.size-box {
  margin: 0 auto 1.25rem;
  background: #e8ecf6;
  border: 2px solid #0d6efd;
  border-radius: 0.4rem;
}

.box-small  { width: 3rem;   height: 2.5rem; margin-top: 2.5rem; }
.box-medium { width: 4.5rem; height: 3.75rem; margin-top: 1.25rem; }
.box-large  { width: 6rem;   height: 5rem; }

/* ---------- Call to action ---------- */
.cta {
  background: #0f1b3d;
  color: #ffffff;
  border-radius: 1rem;
  padding: 2rem 2.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
}

.cta-text {
  color: #c9d2ea;
}

/* ---------- Small screens ---------- */
@media (max-width: 576px) {
  .hero {
    padding: 3rem 0;
  }
  .hero-title {
    font-size: 2.2rem;
  }
  .cta {
    padding: 1.5rem;
  }
}