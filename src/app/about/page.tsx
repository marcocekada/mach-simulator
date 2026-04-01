import Link from 'next/link';

export const metadata = {
  title: 'About - MACH SIMULATOR',
  description: 'Technical documentation and scientific methods behind the Mach Simulator',
};

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 bg-black/40 border border-cyan-900/30 rounded-lg px-5 py-3 font-mono text-sm text-green-300 overflow-x-auto">
      {children}
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-2xl font-bold text-cyan-400 mt-16 mb-6 pb-2 border-b border-cyan-900/30 scroll-mt-20">
      {children}
    </h2>
  );
}

function SubSection({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-bold text-cyan-300 mt-10 mb-4">{children}</h3>;
}

function Param({ name, value, unit }: { name: string; value: string; unit?: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-gray-800/50">
      <span className="text-gray-400">{name}</span>
      <span className="text-white font-mono">{value}{unit && <span className="text-gray-500 ml-1">{unit}</span>}</span>
    </div>
  );
}

function ConfigTable({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return (
    <div className="my-6 overflow-x-auto">
      <div className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">{title}</div>
      <table className="w-full text-xs font-mono border-collapse">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="text-left py-2 px-3 bg-gray-800/60 text-cyan-400 border border-gray-700/50 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-gray-800/30">
              {row.map((cell, j) => (
                <td key={j} className="py-1.5 px-3 border border-gray-800/50 text-gray-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#060610] text-white">
      {/* Header */}
      <header className="border-b border-cyan-900/30 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-red-600/20 border border-red-500/40 rounded flex items-center justify-center">
                <span className="text-red-400 text-lg font-bold">M</span>
              </div>
              <span className="text-sm font-bold font-mono tracking-wider text-white">MACH SIMULATOR</span>
            </Link>
            <span className="text-gray-600 font-mono text-xs">/</span>
            <span className="text-cyan-400 font-mono text-xs uppercase">About &amp; Documentation</span>
          </div>
          <Link
            href="/"
            className="text-xs font-mono text-gray-500 hover:text-cyan-400 border border-gray-700 hover:border-cyan-700 px-3 py-1.5 rounded transition-all"
          >
            Back to Simulator
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Title block */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">
            Mach Simulator
          </h1>
          <p className="text-lg text-cyan-400 font-mono mb-2">
            A Computational Framework for Hypersonic and Ballistic Missile Trajectory Simulation with Interception Probability Analysis
          </p>
          <div className="text-xs text-gray-500 font-mono mt-4 space-y-1">
            <div>Technical Documentation &mdash; v1.0</div>
            <div>Built with Next.js, TypeScript, Tailwind CSS, Leaflet</div>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="bg-gray-900/60 border border-cyan-900/30 rounded-lg p-6 mb-12">
          <h2 className="text-sm font-mono text-cyan-400 uppercase tracking-wider mb-4">Table of Contents</h2>
          <nav className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm">
            {[
              ['1', 'abstract', 'Abstract'],
              ['2', 'geodesic', 'Geodesic Computation'],
              ['3', 'atmospheric', 'Atmospheric Model'],
              ['4', 'ballistic', 'Ballistic Trajectory Model'],
              ['5', 'hypersonic', 'Hypersonic Trajectory Model'],
              ['6', 'aerodynamic', 'Aerodynamic Forces'],
              ['7', 'interception', 'Interception Analysis'],
              ['8', 'probability', 'Probability of Kill (Pk)'],
              ['9', 'configurations', 'Missile Configurations'],
              ['10', 'defense-configs', 'Defense System Configurations'],
              ['11', 'architecture', 'Software Architecture'],
              ['12', 'limitations', 'Limitations & Assumptions'],
              ['13', 'references', 'References'],
            ].map(([num, id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-center gap-2 py-1 text-gray-400 hover:text-cyan-300 transition-colors"
              >
                <span className="text-cyan-600 font-mono text-xs w-6">{num}.</span>
                {label}
              </a>
            ))}
          </nav>
        </div>

        {/* === 1. ABSTRACT === */}
        <SectionTitle id="abstract">1. Abstract</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            Mach Simulator is a client-side computational tool for simulating the trajectories of hypersonic cruise missiles and ballistic missiles launched between arbitrary geographic coordinates on the Earth&apos;s surface. The simulator computes great-circle distances using the Haversine formula, generates point-by-point trajectory profiles accounting for atmospheric density variations, gravitational effects, and aerodynamic drag, and performs interception feasibility analysis against configurable air defense systems.
          </p>
          <p>
            The system models two fundamentally different flight profiles: <strong>ballistic trajectories</strong> following sub-orbital parabolic arcs with boost, midcourse, and terminal phases; and <strong>hypersonic cruise trajectories</strong> maintaining sustained atmospheric flight at Mach 5+ with skip-glide oscillation patterns. All computations run entirely in the browser with no server-side processing or external API calls.
          </p>
          <p>
            Interception analysis employs a multi-factor probability model that evaluates engagement windows, reaction times, speed feasibility, altitude envelope matching, and target maneuverability to produce single-shot and salvo kill probabilities against each defense system in the database.
          </p>
          <div className="bg-yellow-900/15 border border-yellow-700/30 rounded-lg p-4 mt-6">
            <div className="text-yellow-400 text-xs font-mono uppercase tracking-wider mb-2">Disclaimer</div>
            <p className="text-sm text-yellow-200/70">
              This simulator is intended for educational and illustrative purposes only. All missile specifications, defense system parameters, and computed results are approximate and should not be considered operationally accurate. Real-world missile trajectories involve classified performance parameters, complex guidance systems, and environmental variables not modeled here.
            </p>
          </div>
        </div>

        {/* === 2. GEODESIC === */}
        <SectionTitle id="geodesic">2. Geodesic Computation</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The fundamental distance computation uses the <strong>Haversine formula</strong>, which calculates the great-circle distance between two points on a sphere. While not accounting for Earth&apos;s oblate spheroid shape (which introduces errors up to ~0.3%), it provides sufficient accuracy for trajectory simulation purposes.
          </p>

          <SubSection>2.1 Haversine Distance</SubSection>
          <p>
            Given two points P&#8321;(&#966;&#8321;, &#955;&#8321;) and P&#8322;(&#966;&#8322;, &#955;&#8322;) where &#966; is latitude and &#955; is longitude (in radians):
          </p>
          <Formula>
            a = sin&#178;(&#916;&#966;/2) + cos(&#966;&#8321;) &middot; cos(&#966;&#8322;) &middot; sin&#178;(&#916;&#955;/2)
            <br />
            c = 2 &middot; atan2(&#8730;a, &#8730;(1&minus;a))
            <br />
            d = R &middot; c
          </Formula>
          <p>where:</p>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-1">
            <Param name="R (Earth radius)" value="6,371" unit="km" />
            <Param name="&#916;&#966;" value="&#966;&#8322; &minus; &#966;&#8321;" unit="rad" />
            <Param name="&#916;&#955;" value="&#955;&#8322; &minus; &#955;&#8321;" unit="rad" />
          </div>

          <SubSection>2.2 Initial Bearing (Azimuth)</SubSection>
          <p>
            The initial bearing &#952; from P&#8321; toward P&#8322; along the great circle is computed as:
          </p>
          <Formula>
            &#952; = atan2(sin(&#916;&#955;) &middot; cos(&#966;&#8322;), cos(&#966;&#8321;) &middot; sin(&#966;&#8322;) &minus; sin(&#966;&#8321;) &middot; cos(&#966;&#8322;) &middot; cos(&#916;&#955;))
          </Formula>
          <p>
            This bearing is used to compute intermediate waypoints along the trajectory. Each trajectory point is projected along the great-circle arc using the <strong>destination point formula</strong>:
          </p>
          <Formula>
            &#966;&#8322; = asin(sin(&#966;&#8321;) &middot; cos(d/R) + cos(&#966;&#8321;) &middot; sin(d/R) &middot; cos(&#952;))
            <br />
            &#955;&#8322; = &#955;&#8321; + atan2(sin(&#952;) &middot; sin(d/R) &middot; cos(&#966;&#8321;), cos(d/R) &minus; sin(&#966;&#8321;) &middot; sin(&#966;&#8322;))
          </Formula>
        </div>

        {/* === 3. ATMOSPHERIC === */}
        <SectionTitle id="atmospheric">3. Atmospheric Model</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The simulator employs a simplified but physically meaningful atmospheric model combining an exponential density profile with an ISA (International Standard Atmosphere) temperature model.
          </p>

          <SubSection>3.1 Density Profile</SubSection>
          <p>
            Atmospheric density decreases approximately exponentially with altitude. The model uses:
          </p>
          <Formula>
            &#961;(h) = &#961;&#8320; &middot; exp(&minus;h / H)
          </Formula>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-1">
            <Param name="&#961;&#8320; (sea-level density)" value="1.225" unit="kg/m&#179;" />
            <Param name="H (scale height)" value="8.5" unit="km" />
          </div>
          <p>
            This exponential model is accurate to within ~5% up to approximately 80 km altitude. Above the Karman line (100 km), the atmosphere is effectively negligible for drag purposes but the model correctly produces near-zero density values.
          </p>

          <SubSection>3.2 Speed of Sound (ISA)</SubSection>
          <p>
            The local speed of sound depends on temperature, which varies with altitude according to the ISA model. The simulator implements a multi-layer temperature profile:
          </p>
          <Formula>
            c(h) = &#8730;(&#947; &middot; R&#8321; &middot; T(h))
          </Formula>
          <p>where &#947; = 1.4 (ratio of specific heats for air), R&#8321; = 287 J/(kg&middot;K), and T(h) follows the piecewise model:</p>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-2">
            <div className="flex justify-between border-b border-gray-700/50 pb-1">
              <span className="text-gray-400">Troposphere (0&ndash;11 km)</span>
              <span className="text-cyan-300">T = 288.15 &minus; 6.5h</span>
            </div>
            <div className="flex justify-between border-b border-gray-700/50 pb-1">
              <span className="text-gray-400">Tropopause (11&ndash;20 km)</span>
              <span className="text-cyan-300">T = 216.65 K (isothermal)</span>
            </div>
            <div className="flex justify-between border-b border-gray-700/50 pb-1">
              <span className="text-gray-400">Stratosphere I (20&ndash;32 km)</span>
              <span className="text-cyan-300">T = 216.65 + 1.0(h &minus; 20)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Stratosphere II (32+ km)</span>
              <span className="text-cyan-300">T = 228.65 + 2.8(h &minus; 32)</span>
            </div>
          </div>
          <p>
            The minimum temperature is clamped at 180 K. At sea level, c &#8776; 343 m/s. At the tropopause, c &#8776; 295 m/s. This variation means that a missile&apos;s true airspeed at a given Mach number depends on altitude &mdash; Mach 10 at 25 km altitude corresponds to a different velocity in m/s than Mach 10 at sea level.
          </p>
        </div>

        {/* === 4. BALLISTIC === */}
        <SectionTitle id="ballistic">4. Ballistic Trajectory Model</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            Ballistic missiles follow sub-orbital trajectories consisting of three distinct phases: <strong>boost</strong> (powered ascent), <strong>midcourse</strong> (unpowered inertial flight through the upper atmosphere or space), and <strong>terminal</strong> (atmospheric reentry and descent to target).
          </p>

          <SubSection>4.1 Apogee Calculation</SubSection>
          <p>
            The trajectory apogee (maximum altitude) is determined by the missile class and range. Real ballistic missiles have class-dependent apogee-to-range ratios:
          </p>
          <Formula>
            H_apogee = min(R &middot; f_apogee, H_max)
          </Formula>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-2">
            <div className="flex justify-between border-b border-gray-700/50 pb-1">
              <span className="text-gray-400">SRBM (&lt;1000 km)</span>
              <span className="text-yellow-300">f_apogee &#8776; 0.4 (lofted trajectory)</span>
            </div>
            <div className="flex justify-between border-b border-gray-700/50 pb-1">
              <span className="text-gray-400">MRBM (1000&ndash;3000 km)</span>
              <span className="text-yellow-300">f_apogee &#8776; 0.5</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">ICBM (&gt;5500 km)</span>
              <span className="text-yellow-300">f_apogee &#8776; 0.25 (min energy trajectory)</span>
            </div>
          </div>

          <SubSection>4.2 Launch Angle</SubSection>
          <p>
            The launch elevation angle is derived from the parabolic approximation relating apogee to range:
          </p>
          <Formula>
            &#952;_launch = atan(4H / R)
          </Formula>
          <p>
            For an ideal vacuum trajectory, the optimal angle for maximum range is 45&deg;. With atmospheric drag and Earth rotation, real missiles typically launch at 30&ndash;40&deg;.
          </p>

          <SubSection>4.3 Flight Time Estimation</SubSection>
          <p>
            Total flight time is estimated from the average horizontal velocity component:
          </p>
          <Formula>
            T = d / (v &middot; cos(&#952;) &middot; &#951;)
          </Formula>
          <p>
            where &#951; = 0.85 is an efficiency factor accounting for non-ideal trajectory effects (drag losses, gravity turn, Earth curvature). The velocity v = M &middot; c&#8320; where M is the configured Mach number and c&#8320; = 343 m/s.
          </p>

          <SubSection>4.4 Altitude Profile</SubSection>
          <p>
            The altitude at any point along the trajectory is modeled as a parabolic function of the path fraction f &#8712; [0, 1]:
          </p>
          <Formula>
            h(f) = 4 &middot; H_apogee &middot; f &middot; (1 &minus; f)
          </Formula>
          <p>
            This produces h(0) = 0, h(0.5) = H_apogee, h(1) = 0, matching the expected ballistic arc. The peak altitude occurs at the midpoint of the ground track.
          </p>

          <SubSection>4.5 Velocity Profile by Phase</SubSection>
          <div className="bg-gray-800/40 rounded p-4 text-sm space-y-3">
            <div>
              <span className="text-orange-400 font-mono font-bold">BOOST</span>
              <span className="text-gray-400 ml-2">(0 &#8594; t_burnout)</span>
              <p className="text-gray-400 mt-1 text-xs">Progressive acceleration from 0.2M to full Mach. Duration equals configured burn time (50&ndash;190s depending on missile class).</p>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">v(t) = M &middot; 0.2 + M &middot; 0.8 &middot; (t / t_burn)</div>
            </div>
            <div>
              <span className="text-yellow-400 font-mono font-bold">MIDCOURSE</span>
              <span className="text-gray-400 ml-2">(t_burnout &#8594; 0.85T)</span>
              <p className="text-gray-400 mt-1 text-xs">Inertial flight at ~0.95M, rising to 1.1M during descent due to gravitational acceleration.</p>
            </div>
            <div>
              <span className="text-red-400 font-mono font-bold">TERMINAL</span>
              <span className="text-gray-400 ml-2">(0.85T &#8594; T)</span>
              <p className="text-gray-400 mt-1 text-xs">High-speed reentry at ~1.1M, decelerating to ~0.9M at impact due to increasing atmospheric drag.</p>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">v(t) = M &middot; 1.1 &middot; (1 &minus; 0.15 &middot; f_term)</div>
            </div>
          </div>
        </div>

        {/* === 5. HYPERSONIC === */}
        <SectionTitle id="hypersonic">5. Hypersonic Trajectory Model</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            Hypersonic cruise missiles fly fundamentally differently from ballistic missiles. Instead of exiting the atmosphere, they maintain sustained flight within the upper atmosphere (typically 20&ndash;40 km altitude) using scramjet or rocket-ramjet propulsion at speeds exceeding Mach 5.
          </p>

          <SubSection>5.1 Cruise Speed at Altitude</SubSection>
          <p>
            The true airspeed of a hypersonic vehicle depends on the local speed of sound at cruise altitude:
          </p>
          <Formula>
            v_cruise = M &middot; c(h_cruise)
          </Formula>
          <p>
            At a typical cruise altitude of 25 km, c &#8776; 298 m/s, so Mach 8 corresponds to approximately 2,384 m/s (8,582 km/h).
          </p>

          <SubSection>5.2 Flight Phases</SubSection>
          <div className="bg-gray-800/40 rounded p-4 text-sm space-y-3">
            <div>
              <span className="text-orange-400 font-mono font-bold">BOOST</span>
              <span className="text-gray-400 ml-2">(~90 seconds)</span>
              <p className="text-gray-400 mt-1 text-xs">Climb to cruise altitude with smooth acceleration. Uses an ease-in-out interpolation for realistic acceleration profile:</p>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">
                altitude(t) = h_cruise &middot; easeInOut(t / t_boost)<br />
                v(t) = M &middot; 0.3 + M &middot; 0.7 &middot; easeInOut(t / t_boost)
              </div>
            </div>
            <div>
              <span className="text-cyan-400 font-mono font-bold">CRUISE</span>
              <span className="text-gray-400 ml-2">(bulk of flight time)</span>
              <p className="text-gray-400 mt-1 text-xs">Near-horizontal flight with skip-glide oscillations simulating the characteristic &quot;wavy&quot; flight path of hypersonic glide vehicles. Three sinusoidal oscillation cycles with 15% altitude amplitude:</p>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">
                h(t) = h_cruise + 0.15 &middot; h_cruise &middot; sin(f &middot; 3 &middot; 2&#960;)<br />
                v(t) = M &middot; (0.95 + 0.05 &middot; sin(f &middot; 4 &middot; 2&#960;))
              </div>
            </div>
            <div>
              <span className="text-red-400 font-mono font-bold">TERMINAL</span>
              <span className="text-gray-400 ml-2">(~50 km to target)</span>
              <p className="text-gray-400 mt-1 text-xs">Steep dive toward target with velocity increasing up to ~1.15M due to gravitational acceleration and potential energy conversion.</p>
            </div>
          </div>

          <SubSection>5.3 Ease-In-Out Function</SubSection>
          <p>
            The boost phase uses a smooth acceleration curve to avoid unrealistic step changes in velocity:
          </p>
          <Formula>
            easeInOut(t) = &#123; 2t&#178; if t &lt; 0.5, 1 &minus; (&minus;2t + 2)&#178;/2 otherwise &#125;
          </Formula>
        </div>

        {/* === 6. AERODYNAMIC === */}
        <SectionTitle id="aerodynamic">6. Aerodynamic Forces</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The simulator computes three key aerodynamic quantities at each trajectory point, providing insight into the physical environment the missile experiences throughout its flight.
          </p>

          <SubSection>6.1 Dynamic Pressure</SubSection>
          <p>
            Dynamic pressure represents the kinetic energy per unit volume of the airflow and determines structural loads on the vehicle:
          </p>
          <Formula>
            q = &#189; &middot; &#961;(h) &middot; v&#178;
          </Formula>
          <p>
            At hypersonic speeds within the atmosphere, dynamic pressure can reach extreme values. For example, at Mach 8 and 25 km altitude: &#961; &#8776; 0.040 kg/m&#179;, v &#8776; 2,384 m/s, yielding q &#8776; 113 kPa &mdash; a significant structural load requiring advanced thermal protection systems.
          </p>

          <SubSection>6.2 Drag Force</SubSection>
          <Formula>
            F_d = q &middot; C_d &middot; A_ref
          </Formula>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-1">
            <Param name="C_d ballistic" value="0.15" />
            <Param name="C_d hypersonic" value="0.05" />
            <Param name="A_ref (reference area)" value="0.5" unit="m&#178;" />
          </div>
          <p>
            The lower drag coefficient for hypersonic vehicles reflects their optimized aerodynamic design (sharp leading edges, waverider configurations) compared to blunt ballistic reentry vehicles. These coefficients are simplified constants; real vehicles have Mach-dependent C_d curves that increase dramatically at transonic speeds and decrease in the hypersonic regime.
          </p>

          <SubSection>6.3 Drag Deceleration</SubSection>
          <Formula>
            a_drag = F_d / m = (&#189; &middot; &#961; &middot; v&#178; &middot; C_d &middot; A) / m
          </Formula>
          <p>
            This quantity, displayed in the timeline slider, shows how aerodynamic braking varies dramatically along the trajectory &mdash; negligible at apogee (for ballistic missiles) but extreme during terminal phase reentry.
          </p>
        </div>

        {/* === 7. INTERCEPTION === */}
        <SectionTitle id="interception">7. Interception Analysis</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The interception analysis evaluates whether a given defense system can successfully engage a missile along its computed trajectory. The analysis proceeds in three stages: <strong>envelope matching</strong>, <strong>engagement window computation</strong>, and <strong>probability estimation</strong>.
          </p>

          <SubSection>7.1 Engagement Envelope</SubSection>
          <p>
            For each trajectory point, the system checks three conditions against the defense system&apos;s operational envelope:
          </p>
          <div className="bg-gray-800/40 rounded p-4 text-sm space-y-2 font-mono">
            <div className="text-cyan-300">1. Range: d_min &#8804; d(point, defense) &#8804; d_max</div>
            <div className="text-cyan-300">2. Altitude: h_min &#8804; h(point) &#8804; h_max</div>
            <div className="text-cyan-300">3. Speed: v_target(point) &#8804; v_max_target</div>
          </div>
          <p>
            Points satisfying all three conditions form the set of <strong>engageable points</strong>. If this set is empty, interception is declared impossible.
          </p>

          <SubSection>7.2 Optimal Intercept Point</SubSection>
          <p>
            Among all engageable points, the simulator selects the optimal intercept point by maximizing a composite score:
          </p>
          <Formula>
            score = 0.3 &middot; f_range + 0.3 &middot; f_altitude + 0.4 &middot; f_speed
          </Formula>
          <p>where each factor is normalized to [0, 1]:</p>
          <div className="bg-gray-800/40 rounded p-4 text-sm space-y-2">
            <div><span className="text-cyan-300 font-mono">f_range</span> &mdash; preference for mid-range engagements (normalized deviation from envelope center)</div>
            <div><span className="text-cyan-300 font-mono">f_altitude</span> &mdash; preference for mid-altitude engagements</div>
            <div><span className="text-cyan-300 font-mono">f_speed</span> &mdash; preference for lower target speed (weighted 40% as it most affects Pk)</div>
          </div>

          <SubSection>7.3 Engagement Window</SubSection>
          <Formula>
            W = t_last_engageable &minus; t_first_engageable
          </Formula>
          <p>
            The engagement window must exceed the system&apos;s reaction time (t_react) for interception to be feasible. Systems like the S-500 have reaction times as low as 4 seconds, while Aegis BMD requires up to 15 seconds.
          </p>
        </div>

        {/* === 8. PROBABILITY === */}
        <SectionTitle id="probability">8. Probability of Kill (Pk)</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The probability of kill is the core metric of interception analysis. The simulator uses a multi-factor model that degrades the system&apos;s baseline Pk according to engagement conditions.
          </p>

          <SubSection>8.1 Single-Shot Pk</SubSection>
          <Formula>
            Pk_single = Pk_base &middot; f_speed &middot; f_altitude &middot; f_maneuver &middot; f_time
          </Formula>

          <div className="bg-gray-800/40 rounded p-4 text-sm space-y-4">
            <div>
              <span className="text-yellow-300 font-mono font-bold">f_speed</span>
              <span className="text-gray-400 ml-2">&mdash; Speed feasibility factor</span>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">f_speed = max(0, 1 &minus; (v_target / v_max)&#179;)</div>
              <p className="text-gray-500 text-xs mt-1">Cubic penalty. A target at 90% of the system&apos;s speed limit retains only 27% of this factor. This models the rapidly degrading tracking accuracy as targets approach the system&apos;s kinematic limits.</p>
            </div>
            <div>
              <span className="text-yellow-300 font-mono font-bold">f_altitude</span>
              <span className="text-gray-400 ml-2">&mdash; Altitude envelope factor</span>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">f_altitude = max(0, 1 &minus; ((h &minus; h_mid) / h_half_range)&#178;)</div>
              <p className="text-gray-500 text-xs mt-1">Quadratic penalty toward envelope edges. Peak performance at the midpoint of the system&apos;s altitude range.</p>
            </div>
            <div>
              <span className="text-yellow-300 font-mono font-bold">f_maneuver</span>
              <span className="text-gray-400 ml-2">&mdash; Target maneuverability factor</span>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">
                f_maneuver = 0.60 (hypersonic)<br />
                f_maneuver = 0.85 (ballistic)
              </div>
              <p className="text-gray-500 text-xs mt-1">Hypersonic vehicles are significantly harder to intercept due to their ability to execute unpredictable lateral maneuvers, unlike ballistic warheads on predictable parabolic paths.</p>
            </div>
            <div>
              <span className="text-yellow-300 font-mono font-bold">f_time</span>
              <span className="text-gray-400 ml-2">&mdash; Time window factor</span>
              <div className="font-mono text-green-300 text-xs mt-1 bg-black/30 p-2 rounded">f_time = min(1, W / (3 &middot; t_react))</div>
              <p className="text-gray-500 text-xs mt-1">Reaches 1.0 when the engagement window is at least 3x the reaction time, providing comfortable margin for fire solution refinement.</p>
            </div>
          </div>

          <SubSection>8.2 Salvo Probability</SubSection>
          <p>
            Multiple interceptors are launched to increase overall kill probability. The salvo size is automatically computed to approach Pk &#8805; 0.95:
          </p>
          <Formula>
            Pk_salvo = 1 &minus; (1 &minus; Pk_single)^N
          </Formula>
          <Formula>
            N = min(N_ready, &#8968;3 / Pk_single&#8969;)
          </Formula>
          <p>
            This formula assumes independent shot attempts &mdash; a simplification that may overestimate Pk_salvo when shots are closely spaced in time (correlated misses). For example, with Pk_single = 0.3 and N = 4 interceptors:
          </p>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono">
            Pk_salvo = 1 &minus; (1 &minus; 0.3)&#8308; = 1 &minus; 0.7&#8308; = 1 &minus; 0.2401 = <span className="text-green-400 font-bold">76.0%</span>
          </div>
        </div>

        {/* === 9. CONFIGURATIONS === */}
        <SectionTitle id="configurations">9. Missile Configurations</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            The simulator includes 12 pre-configured missiles (6 hypersonic, 6 ballistic) plus 2 fully customizable configurations. All parameters are editable when the &quot;Custom&quot; variant is selected.
          </p>

          <ConfigTable
            title="Hypersonic Missiles"
            headers={['Name', 'Country', 'Mach', 'Range (km)', 'Cruise Alt (km)', 'CEP (m)']}
            rows={[
              ['Kh-47M2 Kinzhal', 'Russia', '5-10', '2,000', '20', '10'],
              ['3M22 Zircon', 'Russia', '5-9', '1,000', '28', '15'],
              ['DF-ZF (WU-14)', 'China', '5-10', '2,500', '30', '20'],
              ['Agni-P HGV', 'India', '5-8', '2,000', '25', '25'],
              ['AGM-183A ARRW', 'USA', '5-8', '1,600', '25', '8'],
              ['Custom', 'Any', '3-25', '5,000', '30', '15'],
            ]}
          />

          <ConfigTable
            title="Ballistic Missiles"
            headers={['Name', 'Country', 'Class', 'Mach', 'Range (km)', 'Apogee Factor', 'Burn (s)']}
            rows={[
              ['Iskander-M', 'Russia', 'SRBM', '4-7.5', '500', '0.40', '50'],
              ['DF-21D', 'China', 'MRBM', '6-10', '1,800', '0.50', '80'],
              ['Minuteman III', 'USA', 'ICBM', '15-23', '13,000', '0.25', '180'],
              ['Topol-M', 'Russia', 'ICBM', '15-22', '11,000', '0.25', '190'],
              ['Shaheen-III', 'Pakistan', 'IRBM', '8-14', '2,750', '0.35', '120'],
              ['Custom', 'Any', 'Any', '2-25', '15,000', '0.30', '120'],
            ]}
          />
        </div>

        {/* === 10. DEFENSE CONFIGS === */}
        <SectionTitle id="defense-configs">10. Defense System Configurations</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <p>
            Seven defense systems are modeled, spanning the full spectrum from short-range point defense to exo-atmospheric ballistic missile defense.
          </p>

          <ConfigTable
            title="Defense Systems"
            headers={['Name', 'Country', 'Type', 'Range (km)', 'Alt (km)', 'Max Target', 'Pk Base', 'React (s)']}
            rows={[
              ['S-400 Triumf', 'Russia', 'SAM', '2-400', '0.01-30', 'M14.5', '90%', '9'],
              ['Patriot PAC-3', 'USA', 'SAM', '3-160', '0.06-25', 'M8', '80%', '9'],
              ['THAAD', 'USA', 'TMD', '50-200', '40-150', 'M14', '95%', '12'],
              ['Iron Dome', 'Israel', 'SHORAD', '4-70', '0.03-10', 'M3', '85%', '4'],
              ['Aegis SM-3', 'USA', 'BMD', '100-700', '70-500', 'M15', '85%', '15'],
              ['S-500 Prometey', 'Russia', 'ABM', '10-600', '5-200', 'M20', '92%', '4'],
              ['Arrow 3', 'Israel', 'ABM', '100-2400', '40-100', 'M15', '90%', '10'],
            ]}
          />

          <p>
            Note the trade-offs between systems: THAAD has the highest base Pk (95%) but operates only in the 40&ndash;150 km altitude band, making it effective only during the midcourse phase of ballistic trajectories. Iron Dome has the fastest reaction time (4s) but can only engage targets below Mach 3, rendering it ineffective against any hypersonic threat. The S-500 has the highest speed ceiling (Mach 20) and fastest reaction time among long-range systems, designed specifically for the anti-hypersonic role.
          </p>
        </div>

        {/* === 11. ARCHITECTURE === */}
        <SectionTitle id="architecture">11. Software Architecture</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <SubSection>11.1 Technology Stack</SubSection>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono space-y-1">
            <Param name="Framework" value="Next.js 16 (App Router)" />
            <Param name="Language" value="TypeScript" />
            <Param name="Styling" value="Tailwind CSS v4" />
            <Param name="Maps" value="Leaflet + react-leaflet" />
            <Param name="Tiles" value="CartoDB Dark Matter" />
            <Param name="Charts" value="HTML5 Canvas (custom)" />
            <Param name="Database" value="None (JSON config files)" />
            <Param name="Deployment" value="Static export capable" />
          </div>

          <SubSection>11.2 Module Structure</SubSection>
          <div className="bg-black/40 border border-gray-700/50 rounded-lg p-4 font-mono text-xs text-gray-300 leading-6">
            <pre>{`src/
  config/
    missiles.json        # 12 missile configurations
    defense-systems.json # 7 defense system specs
    scenarios.json       # 5 preset scenarios
    constants.json       # Physical constants
  lib/
    types.ts             # TypeScript type definitions
    physics.ts           # Haversine, atmospheric model,
                         # trajectory generation, formulas
    interception.ts      # Engagement analysis, Pk computation
    simulation.ts        # Orchestrator combining all models
  components/
    MissileSelector.tsx  # Missile type/model selection
    MachControl.tsx      # Speed slider with conversions
    CoordinateInput.tsx  # Lat/lon input + city presets
    DefenseSelector.tsx  # Defense system selection
    InteractiveMap.tsx   # Leaflet map with point placement
    TrajectoryChart.tsx  # Altitude vs distance (canvas)
    VelocityChart.tsx    # Mach vs time (canvas)
    FormulaDisplay.tsx   # Step-by-step formula rendering
    ResultsPanel.tsx     # Summary stats + interception
    TimelineSlider.tsx   # Scrubber with instantaneous data
  app/
    page.tsx             # Main simulator page
    about/page.tsx       # This documentation page
    layout.tsx           # Root layout
    globals.css          # Global styles + Leaflet overrides`}</pre>
          </div>

          <SubSection>11.3 Data Flow</SubSection>
          <p>The simulation pipeline follows a clear unidirectional flow:</p>
          <div className="bg-gray-800/40 rounded p-4 text-sm font-mono text-center space-y-2">
            <div className="text-cyan-300">User Input (missile, Mach, coordinates, defense)</div>
            <div className="text-gray-500">&#8595;</div>
            <div className="text-yellow-300">runSimulation() orchestrator</div>
            <div className="text-gray-500">&#8595;</div>
            <div className="flex justify-center gap-8">
              <div className="text-orange-300">generateTrajectory()<br /><span className="text-gray-500 text-xs">500 points</span></div>
              <div className="text-green-300">generateFormulaSteps()<br /><span className="text-gray-500 text-xs">6-8 steps</span></div>
            </div>
            <div className="text-gray-500">&#8595;</div>
            <div className="text-green-400">analyzeInterception()</div>
            <div className="text-gray-500">&#8595;</div>
            <div className="text-purple-300">FullSimulationResult &#8594; UI Components</div>
          </div>

          <SubSection>11.4 Trajectory Resolution</SubSection>
          <p>
            Each trajectory is computed as 500 discrete points (configurable via numPoints parameter). For an ICBM with ~30 minute flight time, this yields one point every ~3.6 seconds. For a short-range Iskander with ~90 seconds flight time, points are ~0.18 seconds apart. The timeline slider in the UI allows scrubbing through all 500 points with instantaneous readouts of position, velocity, altitude, dynamic pressure, drag force, and air density.
          </p>
        </div>

        {/* === 12. LIMITATIONS === */}
        <SectionTitle id="limitations">12. Limitations &amp; Assumptions</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-4">
          <div className="space-y-3">
            {[
              ['Spherical Earth', 'The Haversine formula assumes a perfect sphere (R = 6,371 km). Earth\'s WGS-84 ellipsoid introduces up to 0.3% distance errors at high latitudes.'],
              ['No Earth rotation', 'Coriolis effects, which deflect long-range trajectories eastward and affect ICBM accuracy, are not modeled.'],
              ['No wind model', 'Atmospheric winds, jet streams, and turbulence are not considered. These can significantly affect hypersonic cruise missile trajectories.'],
              ['Constant drag coefficients', 'Real C_d varies with Mach number (transonic drag rise, hypersonic compression). The model uses fixed values.'],
              ['No guidance model', 'Missiles follow pre-computed great-circle paths. Terminal guidance, terrain following, and evasive maneuvers are not dynamically simulated.'],
              ['Simplified Pk model', 'Real interception probability depends on radar cross-section, electronic countermeasures, decoys, salvo timing, and many other classified parameters.'],
              ['Independent shot assumption', 'The salvo Pk formula assumes independent miss probabilities, which may overestimate effectiveness for closely-timed shots.'],
              ['No multi-layer defense', 'The simulator evaluates one defense system at a time. Real integrated air defense networks use layered systems (e.g., S-500 + S-400 + Pantsir).'],
              ['Parabolic altitude model', 'The h(f) = 4Hf(1-f) formula produces symmetric trajectories. Real depressed or lofted trajectories are asymmetric.'],
              ['No thermal effects', 'Aerodynamic heating, which constrains hypersonic vehicle speed and trajectory, is not modeled.'],
            ].map(([title, desc], i) => (
              <div key={i} className="flex gap-3">
                <span className="text-red-400 font-mono text-sm mt-0.5 shrink-0">{(i + 1).toString().padStart(2, '0')}.</span>
                <div>
                  <span className="text-white font-semibold">{title}:</span>{' '}
                  <span className="text-gray-400">{desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* === 13. REFERENCES === */}
        <SectionTitle id="references">13. References</SectionTitle>
        <div className="text-gray-300 leading-relaxed space-y-3 text-sm">
          {[
            ['[1]', 'Sinnott, R.W. (1984). "Virtues of the Haversine". Sky and Telescope, 68(2), 159.'],
            ['[2]', 'U.S. Standard Atmosphere, 1976. NOAA/NASA/USAF. Document NOAA-S/T-76-1562.'],
            ['[3]', 'Anderson, J.D. (2006). Hypersonic and High-Temperature Gas Dynamics, 2nd ed. AIAA.'],
            ['[4]', 'Zarchan, P. (2012). Tactical and Strategic Missile Guidance, 6th ed. AIAA Progress in Astronautics and Aeronautics.'],
            ['[5]', 'Missile Defense Agency (MDA). "Ballistic Missile Defense System Overview". U.S. Department of Defense.'],
            ['[6]', 'Acton, J.M. (2015). "Hypersonic Boost-Glide Weapons". Science & Global Security, 23(3).'],
            ['[7]', 'Wright, D. & Gronlund, L. (2003). "Depressed Trajectory SLBMs: A Technical Evaluation". Science & Global Security, 11(1).'],
            ['[8]', 'Karman, T. von (1963). "The boundary of space". Astronautics, 1(4), 70.'],
          ].map(([ref, text], i) => (
            <div key={i} className="flex gap-3">
              <span className="text-cyan-500 font-mono shrink-0">{ref}</span>
              <span className="text-gray-400">{text}</span>
            </div>
          ))}
        </div>

        {/* Back to simulator */}
        <div className="mt-20 pt-8 border-t border-gray-800 text-center">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-cyan-900/20 border border-cyan-500/40 rounded-lg text-cyan-400 font-mono text-sm uppercase tracking-wider hover:bg-cyan-900/40 transition-all"
          >
            Back to Simulator
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16 py-4 text-center text-[10px] text-gray-600 font-mono">
        MACH SIMULATOR v1.0 | Educational simulation | Data is approximate and for illustrative purposes only
      </footer>
    </div>
  );
}
