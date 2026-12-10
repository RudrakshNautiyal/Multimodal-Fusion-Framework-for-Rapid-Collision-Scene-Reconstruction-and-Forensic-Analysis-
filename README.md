# Multimodal Fusion Framework for Rapid Collision Scene Reconstruction and Forensic Analysis

**CrashTwin3D** is a prototype for bringing crash-event telemetry, scene evidence, 3D reconstruction, and forensic analysis together in one investigation workspace.

**Public demo:** [crash-twin-3d.vercel.app](https://crash-twin-3d.vercel.app/)

> The deployed app is an early-stage demonstration. Some screens use sample data and visual previews; the planned reconstruction, damage-analysis, measurement, and report-generation pipelines are not yet implemented as production inference services.

## The concept

After a collision, useful information is often split across vehicle sensors, phone recordings, photographs, and investigator notes. CrashTwin3D is intended to connect those sources to a single case so an investigator can review what happened, where the evidence came from, and how scene measurements were derived.

The proposed workflow is:

1. **Detect and timestamp a possible impact.** An in-vehicle ESP32 node samples an MPU6050 accelerometer and uses a configurable acceleration threshold to flag a candidate event. A GPS module can attach location and UTC time. The current design uses a 3.5 g threshold as an example; a real device would need calibration and validation for its vehicle and operating conditions.
2. **Create a case and collect evidence.** Investigators add scene video, photographs, telemetry, and other relevant files to the case. Each item should remain associated with its source and capture context. The current interface demonstrates an evidence register with sample assets; it is not yet a production evidence-storage or chain-of-custody system.
3. **Reconstruct scene geometry.** The planned pipeline selects frames from smartphone video and uses DUSt3R/MASt3R to estimate scene geometry without requiring a pre-calibrated camera. The output is intended to be a point cloud or mesh that can be inspected from different viewpoints. Reliable real-world measurements would also require scale references and scene alignment.
4. **Identify damage and relevant regions.** The planned SAM 2 integration segments vehicle damage and other regions of interest. Those regions can then be related to the reconstructed geometry.
5. **Calculate and review measurements.** With calibrated geometry and aligned masks, planned Open3D-based analysis can support measurements such as crush depth, damage dimensions, debris-field area, and impact direction. Results should include their assumptions and confidence, and be reviewed by a qualified investigator.
6. **Prepare a case report.** The target report brings together the event payload, evidence register, reconstruction, measurements, and methodology in a reviewable document. Automated PDF generation is a planned capability, not a completed feature.

The goal is to support faster, more traceable scene analysis—not to determine fault or replace professional investigation.

## System modules

| Module | Intended responsibility | Current status |
| --- | --- | --- |
| Edge telemetry | Detect candidate impacts with an ESP32, MPU6050, and GPS; transmit a timestamped event | Represented by sample/simulated dashboard data; firmware and device integration are not included |
| Evidence intake | Associate videos, images, telemetry, and scene outputs with a case | UI preview with sample assets; persistent upload/storage is not implemented |
| 3D reconstruction | Turn selected video frames into inspectable scene geometry | Stylized canvas preview; DUSt3R/MASt3R inference is not implemented |
| Damage analysis | Segment damage and connect regions to 3D geometry | UI preview; SAM 2 segmentation and Open3D measurement are not implemented |
| Reports and datasets | Present analysis in a report and track evaluation datasets | Demo workflow and dataset register; report export and dataset processing are not implemented |
| Accounts | Register, sign in, restore, and sign out of a workspace session | Implemented with MongoDB, bcrypt password hashes, and an HTTP-only JWT cookie |

## Prototype implementation

The current repository is a web integration shell that demonstrates the proposed workflow and interface. It includes:

- An overview dashboard and navigation for evidence intake, IoT telemetry, 3D reconstruction, forensic analysis, reports, and dataset registration.
- Sample telemetry charts, case activity, evidence rows, module statuses, and stylized scene/damage previews.
- A light/dark theme preference stored in the browser.
- Express authentication endpoints backed by MongoDB.
- A Vercel function entry point that serves the application.

The interface intentionally marks reconstruction and analysis states as prototype, queued, or awaiting results. Demo values and previews must not be interpreted as measurements from a real collision.

## Intended technology

**Implemented in this prototype**

- Frontend: HTML, CSS, and browser JavaScript
- Server/API: Node.js 18+, Express, and the Vercel Node runtime
- Account storage: MongoDB with Mongoose
- Authentication: bcryptjs password hashing and signed JWT session cookies

**Planned integrations**

- Edge device: ESP32, MPU6050, NEO-6M GPS, and Arduino/C++
- Reconstruction: PyTorch with DUSt3R or MASt3R
- Segmentation and geometry: SAM 2 and Open3D
- Reporting: a generated, evidence-linked forensic report

The planned AI and geometry components are not dependencies of the current Node.js app.

## Repository layout

```text
.
├── api/
│   └── index.js       # Vercel Node function entry point
├── app.js             # Browser interactions and demo visualizations
├── index.html         # Dashboard and workspace views
├── server.js          # Express app and authentication routes
├── style.css          # Application styling
├── package.json       # Node scripts and dependencies
├── vercel.json        # Vercel routing/build configuration
└── .env.example       # Local environment variable template
```

## Run locally

Requirements: Node.js 18 or newer and a local MongoDB instance or MongoDB Atlas account for registration and login.

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a long, unique `JWT_SECRET` in `.env`, then start the server:

```powershell
npm start
```

Open [http://localhost:5173](http://localhost:5173). Without MongoDB configured, the dashboard can start, but account registration and login will not work.

For development with automatic Node.js restarts:

```powershell
npm run dev
```

## Deploy to Vercel

The public demo is available at [https://crash-twin-3d.vercel.app/](https://crash-twin-3d.vercel.app/).

To deploy from this repository:

```powershell
npx vercel --prod
```

Configure these environment variables in the Vercel project settings:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string for account data |
| `JWT_SECRET` | Long, random secret for signing session tokens |
| `NODE_ENV` | Set to `production` for secure production cookies |

Ensure the MongoDB deployment permits connections from the Vercel application. Never use the development JWT fallback in production.

## Evaluation data

The dashboard lists these datasets as potential resources for future validation:

- **CarDD** — vehicle damage imagery and labels
- **MAD-CARS** — driving videos for visual/reconstruction experiments
- **CCD (Car Crash Dataset)** — crash videos for event-context research

Confirm each dataset's access terms, license, and suitability before using it. Dataset inclusion in the prototype does not mean the data has been downloaded or processed by this project.

## Roadmap

- Implement reliable sensor firmware and validate impact detection against controlled test data.
- Build case creation, evidence upload, persistence, and appropriate evidence provenance controls.
- Add video frame selection and a DUSt3R/MASt3R reconstruction service.
- Integrate SAM 2 segmentation and align regions with reconstructed geometry.
- Calibrate geometry and validate forensic measurements against known references.
- Generate reports that include source evidence, methods, assumptions, and review status.
- Evaluate the pipeline with appropriately licensed datasets and documented test procedures.

## Responsible use

CrashTwin3D is a research and demonstration prototype. It is not a certified accident-reconstruction system, and its demo content is not evidence. Any future measurements or model outputs should be validated, documented, and interpreted by qualified professionals before being used in an investigation or legal process.

## License

This project is distributed under the [MIT License](LICENSE).
