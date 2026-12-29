export const site = "https://shikivaahan.github.io";

const shelves = {
  records: "Records and reasoning",
  physics: "Physical puzzles",
  mathematics: "Mathematical investigations",
  field: "Evidence in the field",
};

export const notes = [
  {
    slug: "eclipse", field: "Orbital mechanics", title: "Why would a solar sail want an eclipse?",
    summary: "I could set the pointing direction once. Earth could switch off the light for part of every lap. The useful part of the shadow depends on which way the spacecraft is moving.", related: "propagator",
  },
  {
    slug: "echo", group: "physics", field: "Acoustics", title: "Can a slowing source hear its own past?",
    summary: "At Mach one the sound is as far behind as it will ever be. Follow a single pulse until it catches up, then ask how much of it survives.", related: "gauge",
  },
  {
    slug: "plate", group: "physics", field: "Plate bending", title: "Where did the third free-edge condition go?",
    summary: "A free plate edge seems to need three boundary conditions. Replace each twist by a pair of forces and watch what survives at the corners.", related: "springs",
  },
  {
    slug: "heads", group: "records", field: "Machine learning", title: "Do attention heads get slices of a token?",
    summary: "Two numbers go in and two heads get one number each. Change the second input and see what happens to the first head.", related: "sparse",
  },
  {
    slug: "propagator", field: "Software design", title: "Why I built an orbital propagator",
    summary: "What STK already offered, how to enter a two-sided sail and why I wanted one calculation to supply both the push and the twist.", related: "atmosphere",
  },
  {
    slug: "hammer", group: "physics", field: "Fluid transients", title: "The water hammer that looked better on a coarser grid",
    summary: "The pressure oscillations lasted too long when I refined the calculation. In a pipe with a known answer, I can give the same trace two quite different marks.", related: "horizon",
  },
  {
    slug: "fluid", group: "physics", field: "Fluid mechanics", title: "A particle follows Hamilton’s equations. Does the fluid?",
    summary: "Give two flows the same starting velocity. In one, a speck of dye keeps its vorticity. In the other it changes sign, even though the total kinetic energy stays put.", related: "spike",
  },
  {
    slug: "atmosphere", field: "Atmospheric drag", title: "How much air is there at 400 km?",
    summary: "Two estimates during a geomagnetic storm, an ambiguity in the word altitude and a shortcut that worked better than remembering the density.", related: "parallel",
  },
  {
    slug: "flip", group: "physics", field: "Rigid body dynamics", title: "Can the tennis-racket flip steer a solar sail?",
    summary: "I wanted a quarter turn without a steering torque. On a flat sail, the most striking part of the flip leaves the speed of the pointing direction unchanged.", related: "propagator",
  },
  {
    slug: "limit", group: "mathematics", field: "Control theory", title: "A stable system with no final value",
    summary: "The transient dies away. Read the output at every upward crossing of the input and it seems to settle at minus a half. The downward crossings tell a different story.", related: "stability",
  },
  {
    slug: "probe", group: "records", field: "Model interpretation", title: "Who computed the XOR?",
    summary: "A decision tree reads a hidden layer perfectly. Change what the rest of the network does with those same numbers and the tree never notices.", related: "sparse",
  },
  {
    slug: "parallel", field: "Parallel computing", title: "Why eight workers took longer than one",
    summary: "The spacecraft never interact. The programs simulating them still have to queue. A timing study of 64 flights, three ways of running them and the cost of sharing memory.", related: "horizon",
  },
  {
    slug: "shear", group: "mathematics", field: "Linear algebra", title: "Did I just diagonalise a shear?",
    summary: "A shear has only one line of eigenvectors. Splitting a coefficient in half gave me two. A rotating ruler shows what I lost in the exchange.", related: "shape",
  },
  {
    slug: "horizon", field: "Validation", title: "How far can I trust a simulated orbit?",
    summary: "A tiny change to the position of the Sun sent two predictions apart. Removing the shortcut under test left a harder problem: the reference calculation failed its own check.", related: "precision",
  },
  {
    slug: "spike", group: "mathematics", field: "Fluid mechanics", title: "How much energy does a velocity spike cost?",
    summary: "Halve the width of a vortex and double its speed. Its kinetic energy falls by half. A calculation using the mean velocity in each grid cell can lose much more.", related: "springs",
  },
  {
    slug: "moon", group: "physics", field: "Orbital mechanics", title: "When does a moon draw loops?",
    summary: "Enlarge the Moon’s orbit on a drawing and you can make it go backwards around the Sun. The first loop appears just as two speeds trade places.", related: "shape",
  },
  {
    slug: "flyby", group: "physics", field: "Orbital mechanics", title: "Which speed survives a gravity assist?",
    summary: "A probe arrives at 8 km/s and leaves at 8 km/s. Add the same arrow to both velocities and the probe can gain nearly 5 km/s.", related: "seasons",
  },
  {
    slug: "trust", field: "MEng research", title: "Which answer should a proof protect?",
    summary: "Two ways to evaluate a straight line disagree at zero. The answer worth keeping depends on what the caller meant.", related: "contracts",
  },
  {
    slug: "tyres", group: "mathematics", field: "Discrete calculus", title: "The lap that changes nothing",
    summary: "Two cars set identical lap times when the car on soft tyres has its largest lead. Give it a three-second head start and a search for a tie runs forever.", related: "labels",
  },
  {
    slug: "torque", group: "physics", field: "Orbital mechanics", title: "Which zero switches off the air?",
    summary: "I set a drag coefficient to zero and got a different orbit from the one I got by removing the model. At a single instant, how much can the air still turn the spacecraft?", related: "propagator",
  },
  {
    slug: "contracts", field: "Compiled programs", title: "A proof the caller can use",
    summary: "What needs to cross a function boundary, from a loop that runs once to a compiled root finder that borrows its caller’s memory.", related: "certificates",
  },
  {
    slug: "optics", group: "physics", field: "Optics", title: "The gradient a shadowgraph cannot see",
    summary: "A bundle of light moves sideways by four tenths of a millimetre. Follow the rays to see why only the edges give it away, then turn a schlieren knife through a right angle.", related: "shape",
  },
  {
    slug: "curvature", group: "mathematics", field: "Multivariable calculus", title: "Which way is uphill on the diagonal?",
    summary: "A positive mixed derivative leaves room for two downhill paths. Cut a hill and a saddle along the same two diagonals and try to tell them apart.", related: "spline",
  },
  {
    slug: "certificates", field: "Error analysis", title: "Seven times tighter, same arithmetic",
    summary: "An error estimate that fails for a line, a sharper guarantee for one caller and a quadratic whose computed slope is off by a third.", related: "recurrence",
  },
  {
    slug: "river", group: "field", field: "Hydrology", title: "Where does the missing stream rejoin the river?",
    summary: "Two gauges agree perfectly. Move the outlet, replace the missing water with a spring, then find a place to sample dye that can tell the difference.", related: "shape",
  },
  {
    slug: "heap", group: "records", field: "Shortest paths", title: "The same node came out of the heap twice",
    summary: "One arrival at A costs five, the other ten. Watch which one Dijkstra throws away, then give the last edge into A a negative cost.", related: "replay",
  },
  {
    slug: "rarefied", group: "physics", field: "Molecular drag", title: "Why keep dynamic pressure when the air is this thin?",
    summary: "A molecule can cross the width of a sail without meeting another molecule. Count the ones that hit the sail and two factors of speed turn up for quite different reasons.", related: "atmosphere",
  },
  {
    slug: "recurrence", field: "Polynomial evaluation", title: "How a roundoff bound grew to 637",
    summary: "A rounding error travels down two paths. Keeping track of its sign on both turns a useless estimate into a bound you can work out by hand.", related: "heat",
  },
  {
    slug: "minutes", group: "records", field: "Data engineering", title: "What happened at 04:04?",
    summary: "Four receipts in five mornings. The average comes out as two, and every row in the spreadsheet has the right label.", related: "joins",
  },
  {
    slug: "bars", group: "mathematics", field: "Algorithms", title: "How wide are two adjacent bars?",
    summary: "A rectangle five units high can run under a six. Follow a stack of unfinished rectangles to see exactly when each one has to stop.", related: "axes",
  },
  {
    slug: "wobble", group: "physics", field: "Spacecraft dynamics", title: "Does damping a wobble slow the spin?",
    summary: "A spinning disc loses three joules and its axial rate doubles. Apply a braking torque instead and the same gyro can miss the whole manoeuvre.", related: "eclipse",
  },
  {
    slug: "quadrature", field: "Numerical integration", title: "The wrong rule that converged at fourth order",
    summary: "A routine returns nothing but zeros and passes a family of tests. Even a working heat solver can hide a scale error.", related: "bessel",
  },
  {
    slug: "axes", group: "mathematics", field: "Array programming", title: "The square array that hides a bug",
    summary: "Subtract a mean from every entry. The shape is right, the grand total is zero and every diagonal entry is correct. Try looking one place to the right.", related: "quadrature",
  },
  {
    slug: "committee", group: "mathematics", field: "Combinatorics", title: "The committee I counted eighteen times",
    summary: "Pick one student from each class, then fill the remaining seats. Every class gets represented, but some committees are easier to pick than others.", related: "joins",
  },
  {
    slug: "twins", group: "records", field: "Program verification", title: "Which subtraction did I prove correct?",
    summary: "Moving the whole journey north changes the program’s answer for the eastward displacement. Change one byte, recompile and test the result.", related: "contracts",
  },
  {
    slug: "flight", field: "Flight testing", title: "The contour map I threw away",
    summary: "I had six simulator climbs and gaps in a performance map. The most useful extra flight would have put a new line right on top of an old one.", related: "gauge",
  },
  {
    slug: "quiet", group: "field", field: "Field inference", title: "How many quiet walks count as evidence?",
    summary: "I kept expecting to hear a woodpecker. Four walks without a sound can cut the odds of its being there by a factor of sixteen, or barely two.", related: "flight",
  },
  {
    slug: "stagnation", group: "physics", field: "Fluid mechanics", title: "Which speed vanishes at a stagnation point?",
    summary: "Stop the air at the nose of a model and the pressure coefficient reaches one. Stop the wind tunnel and you can’t calculate it.", related: "gauge",
  },
  {
    slug: "residual", group: "mathematics", field: "Galerkin methods", title: "Where does the residual vanish?",
    summary: "A parabola satisfies the equation at just one point. Balance the areas on either side, then give the right end more say.", related: "quadrature",
  },
  {
    slug: "retry", group: "records", field: "Distributed systems", title: "Did the payment go through?",
    summary: "One timeout hides two different ledgers. Retry the payment, then crash the service between moving the money and recording the receipt.", related: "contracts",
  },
  {
    slug: "gauge", field: "Wind tunnel", title: "A second reduction of the wind tunnel readings",
    summary: "My report put 85% of the drag down to friction. Reworking the pressure readings gives a negative number. A plan for a repeat test, starting with an empty tunnel.", related: "thermometer",
  },
  {
    slug: "spline", group: "mathematics", field: "Interpolation", title: "A corner in a supposed natural spline",
    summary: "The curve hits every point and has zero second derivative at both ends. Three dots are enough to catch the mistake in between.", related: "contracts",
  },
  {
    slug: "pendulum", group: "physics", field: "Hamiltonian mechanics", title: "Which rod turns first?",
    summary: "Release a chain of pendulums from the horizontal. Every bob starts falling, but only one rod starts turning. A test for a simulation with any number of links.", related: "springs",
  },
  {
    slug: "damping", group: "mathematics", field: "Numerical integration", title: "The damped spring that gains energy",
    summary: "A tenth of a second gives over thirty steps per oscillation. Forward Euler still turns a damper into a source of energy. How small a step would make the motion believable?", related: "springs",
  },
  {
    slug: "shape", field: "Orbit determination", title: "The orbit fit that forgot the shape",
    summary: "Recovering an ellipse from ten positions without predicting where the satellite was at any particular time. A comparison with my discarded least-squares fit.", related: "thermometer",
  },
  {
    slug: "manometer", group: "physics", field: "Metrology", title: "How far should I tilt a manometer?",
    summary: "A shallower tube stretches the distance between two readings. A degree of error in the pencil marks can more than undo the gain.", related: "gauge",
  },
  {
    slug: "arrow", group: "mathematics", field: "Statistical mechanics", title: "Can an arrow survive an Ising energy?",
    summary: "One spin copies its neighbour. The other insists on disagreeing. Their energy table is identical to that of two spins that prefer to agree.", related: "thermometer",
  },
  {
    slug: "frozen", group: "records", field: "Python", title: "The frozen record that changed",
    summary: "A rejected row now passes its own check. Trace the dictionary and the list inside it to see which edits a frozen dataclass remembers.", related: "trust",
  },
  {
    slug: "thermometer", field: "Statistical physics", title: "Taking a temperature from one snapshot",
    summary: "An old network experiment, 57 binary choices and seven independent cycles. How much can one frozen pattern tell us about the process that produced it?", related: "shape",
  },
  {
    slug: "totals", group: "records", field: "Inverse problems", title: "What did Tuesday cost?",
    summary: "Three monthly bills agree to the penny with two opposite rankings of Tuesday and Friday. Which ten prints would I cost separately?", related: "thermometer",
  },
  {
    slug: "frames", group: "records", field: "Program verification", title: "Who popped the empty frame?",
    summary: "A function returns with every byte intact. The next instruction belongs to the caller, and it frees the wrong object.", related: "contracts",
  },
  {
    slug: "saturn", group: "physics", field: "Attitude control", title: "Can sunlight steer a gyroscope at Saturn?",
    summary: "Give a spinning sail a week to turn through 30°. How much of that week can I spend easing the torque on and off?", related: "flip",
  },
  {
    slug: "springs", field: "Dynamics", title: "The spring that shouldn't stretch",
    summary: "Two masses, three springs and a loop over objects. Updating them one at a time can conserve energy perfectly while exciting the wrong motion.", related: "stability",
  },
  {
    slug: "outlier", field: "Statistics", title: "Which forecast would you send back?",
    group: "records",
    summary: "Six forecasts arrive one at a time. Checking them against the finished file gives the same number of warnings, but sends a different question to the supplier.", related: "replay",
  },
  {
    slug: "wind", group: "field", field: "Atmospheric physics", title: "Where does the wind’s energy go over land?",
    summary: "If rough ground slows the wind, shouldn’t it warm the air? The answer depends on how much air shares the heat and what keeps the wind blowing.", related: "atmosphere",
  },
  {
    slug: "bessel", field: "Numerical integration", title: "Two trapezoidal rules and a backwards sum",
    summary: "Reconstructing two MATLAB integration errors. The comparison turns on how frequently a circle is sampled and the order in which the program visits its points.", related: "quadrature",
  },
  {
    slug: "distance", group: "mathematics", field: "Geometry", title: "Why do we square the coordinates?",
    summary: "An appeal to rotations seemed circular. Adding and subtracting two numbers gets me as far as the square root of two, but so does a ruler with an octagonal unit ball.", related: "shape",
  },
  {
    slug: "krylov", group: "mathematics", field: "Numerical linear algebra", title: "Multiplying by a matrix I never built",
    summary: "Conjugate gradients asks for a matrix product at every step. On a heated rod I can get each entry by reading just three temperatures.", related: "heat",
  },
  {
    slug: "heat", field: "Heat equation", title: "Why roundoff draws stripes",
    summary: "A simulation puts hot and cold spots at alternate points along a rod. Changing just two starting values changes which pattern wins.", related: "signal",
  },
  {
    slug: "challenge", field: "AI evaluation", title: "Are you sure?",
    group: "records",
    summary: "A language model retracts an answer after a nudge. Would a neutral request to check the work have fixed the same mistake?", related: "sparse",
  },
  {
    slug: "barrier", group: "mathematics", field: "Constrained optimisation", title: "Why a vanishing barrier still pushes back",
    summary: "Turn down a logarithmic barrier and its force dies away at every fixed point. Follow the minimum instead and the force can stay finite.", related: "springs",
  },
  {
    slug: "precision", field: "Floating point", title: "When smaller steps erase drag",
    summary: "A spacecraft loses speed over a day. Divide the day into enough steps and the calculated loss vanishes.", related: "horizon",
  },
  {
    slug: "frost", field: "Weather records", title: "Do the Ice Saints bring frost?",
    group: "field",
    summary: "Two freezing days in May fit the calendar perfectly. Slide the dates across eighty years of Dutch weather records and see what else fits.", related: "seasons",
  },
  {
    slug: "quaternion", group: "mathematics", field: "Rotations", title: "One turn from 1 to −1",
    summary: "After a full turn the sail is back where it started. Its quaternion is as far from the starting value as it can get. Should the simulator change the sign?", related: "propagator",
  },
  {
    slug: "stability", field: "Control theory", title: "A clearance calculation for a stable system",
    summary: "One bound allows a disturbance of 1% of the clearance. The exact answer is closer to 3%. An accounting of the missing margin.", related: "springs",
  },
  {
    slug: "sampling", group: "mathematics", field: "Numerical integration", title: "A sail seen by strobe light",
    summary: "Eight exact readings of a rotating thrust give a fictitious sideways push. Move the readings by five seconds and the push reverses.", related: "propagator",
  },
  {
    slug: "dependencies", field: "Proof translation", title: "The declarations nobody wrote",
    group: "records",
    summary: "Extracting a textbook for translation from Rocq to Lean. One parser has a single prerequisite, four or thirty-five, depending on what you need the graph for.", related: "contracts",
  },
  {
    slug: "newton", field: "Root finding", title: "Newton’s method goes round in two steps",
    group: "mathematics",
    summary: "Two tangents send the same guess back and forth forever. Squaring the error breaks the cycle, but where does it leave us?", related: "shape",
  },
  {
    slug: "burn", field: "Orbital mechanics", title: "Why not do the whole plane change at apogee?",
    group: "physics",
    summary: "The satellite is travelling six times as fast at perigee. Give it one degree of the turn there and the trip to geostationary orbit gets cheaper.", related: "propagator",
  },
  {
    slug: "labels", field: "Language models", title: "Which word is false?",
    group: "records",
    summary: "Two pumps start half an hour apart. Three annotators agree on the facts and give the word ‘at’ different labels.", related: "sparse",
  },
  {
    slug: "torsion", field: "Solid mechanics", title: "What a slit does to a tube",
    group: "physics",
    summary: "A cut along the length of a tube leaves the metal just as far from the axis. Why does the same torque now twist it 1,200 times as far?", related: "springs",
  },
  {
    slug: "laplace", group: "mathematics", field: "Linear systems", title: "The inverse exists. Why does the integral diverge?",
    summary: "Stop a Laplace integral after each full turn and it gives zero every time. Stop half a turn later and it gives a different answer.", related: "stability",
  },
  {
    slug: "sparse", field: "Machine reasoning", title: "How much reasoning do I need to see?",
    group: "records",
    summary: "An explanation took 196 tokens. My shorthand took 6,078. Looking back at the cost of SparseIR and two wrong answers its checker accepted.", related: "labels",
  },
  {
    slug: "encoder", field: "Instrumentation", title: "How many pulses measure 40,000 RPM?",
    group: "physics",
    summary: "A shaft turns twice in the time it takes to ask for three speed readings. Count the pulses or time the gap between them?", related: "gauge",
  },
  {
    slug: "feedforward", group: "mathematics", field: "Control theory", title: "More overshoot, same poles",
    summary: "Give a controller exactly the command it needs to hold the target speed. Why does it now overshoot by 21% instead of 4%?", related: "stability",
  },
  {
    slug: "joins", field: "Data engineering", title: "An outer join in pieces",
    group: "records",
    summary: "Three ways to split two large tables give three wrong answers. The deciding question is when you can call a row unmatched.", related: "replay",
  },
  {
    slug: "storage", field: "Energy storage", title: "A bigger tank or a bigger stack for the lunar night?",
    group: "physics",
    summary: "Two loads ask for 50.4 kWh each. A flow battery can supply one of them and leave the other short, with charge to spare at sunrise.", related: "eclipse",
  },
  {
    slug: "diffuser", group: "physics", field: "Aerodynamics", title: "Where does a diffuser speed up the air?",
    summary: "Fit a ramp at the back of a flat floor. The air slows down along the ramp, yet more of it can pass under the floor each second. The distinction shows up on two pressure gauges.", related: "duct",
  },
  {
    slug: "replay", field: "Data engineering", title: "The first snapshot wins",
    group: "records",
    summary: "A change to one field in a data feed turns a passing unit test into a recipe for discarding every later snapshot.", related: "joins",
  },
  {
    slug: "fog", field: "Microclimate", title: "The fog was in the middle",
    group: "field",
    summary: "A fog alert got the night right. The low edge of the field looked clear. How much of the difference could come from looking down instead of across?", related: "thermometer",
  },
  {
    slug: "buckling", field: "Structural mechanics", title: "The minus sign in a buckling mode",
    group: "physics",
    summary: "The first load multiplier is negative. Can I cut material from the part that barely moves? Two spring hinges and a cantilever give different reasons to put the saw down.", related: "springs",
  },
  {
    slug: "seasons", field: "Solar geometry", title: "Where two summers become one",
    group: "physics",
    summary: "At 20° north the Sun passes overhead twice a year. Neither day gets the most sunlight. Noon, daily energy and temperature give three different boundaries.", related: "signal",
  },
  {
    slug: "snow", field: "Remote sensing", title: "A white patch on a ridge",
    group: "field",
    summary: "Snow and pale rock can look alike from a distance. Follow two paths through a millimetre of ice to see what an infrared image could add.", related: "seasons",
  },
  {
    slug: "fan", field: "Turbomachinery", title: "A subsonic fan tip meets supersonic air",
    group: "physics",
    summary: "A gearbox can slow a blade down. How slowly must it turn? Follow the incoming air from the hub to the tip before choosing a gear ratio.", related: "flight",
  },
  {
    slug: "signal", field: "Heat transfer", title: "Can heat carry a message faster than light?",
    group: "physics",
    summary: "The heat equation says the far end warms up immediately. Suppose I give you a thermometer with as many decimal places as you like.", related: "heat",
  },
  {
    slug: "pyramid", field: "Interpolation", title: "The fifth test for a square pyramid",
    group: "mathematics",
    summary: "A table gives the right slope for every plane. Put alternating signs on the four corners of the base and it misses a slope you can read off the sides.", related: "quadrature",
  },
  {
    slug: "mixing", field: "Probability", title: "Two losing games and one scorekeeper",
    group: "mathematics",
    summary: "Flip a coin to choose a game each turn. Whether you gain or lose in the long run depends on which score you show the dealer.", related: "quiet",
  },
  {
    slug: "race", field: "Concurrency", title: "A race without a data race",
    group: "records",
    summary: "Two threads each add one. Find the first moment a final count of two becomes impossible, even though the counter still reads zero.", related: "trust",
  },
  {
    slug: "duct", field: "Gas dynamics", title: "Acceleration in a pipe with friction",
    group: "physics",
    summary: "The wall always pulls backwards. Work out what the air on either side of a section does and the net force changes sign at the speed of sound.", related: "gauge",
  },
  {
    slug: "stress", field: "Elasticity", title: "Why the peak stress keeps climbing",
    group: "physics",
    summary: "A crack and a rounded notch give much the same readings on a coarse grid. Move the first sample closer to the tip and only one peak settles down.", related: "heat",
  },
  {
    slug: "panels", field: "Aerodynamics", title: "Why more panels can still give zero lift",
    group: "physics",
    summary: "A finer mesh keeps the air out of the wing more accurately. Follow a loop around the section to see which part of the flow the solver still cannot change.", related: "gauge",
  },
] as const satisfies readonly {
  slug: string; field: string; title: string; summary: string; related: string;
  group?: keyof typeof shelves;
}[];

export type Slug = (typeof notes)[number]["slug"];
export function note(slug: Slug) {
  return notes.find(entry => entry.slug === slug)!;
}

export const collections = [
  {
    slug: "space", title: "A sail in low Earth orbit",
    summary: "Project Svarog and the simulator I built to study it. Start with the work sunlight can do in one lap, or with the engineering of a thousand flights.",
    introduction: "Our team could test whether a folded sail would open in the stratosphere. That flight couldn't tell us whether a deployed sail would gain orbital energy. In low Earth orbit the same sheet that reflects sunlight catches the air. The answer depends on how the sheet turns and where the spacecraft spends the next few weeks.",
    route: ["Watch ", ["eclipse", "one orbit in sunlight and shadow"], ", then see ", ["propagator", "how the simulator handles a turning sail"], ". For a software route, start with the ", ["parallel", "eight-worker timing study"], ". The ", ["horizon", "final piece"], " explains why I couldn't use one expensive simulation as the answer key for the cheap ones."],
    entries: ["eclipse", "propagator", "atmosphere", "parallel", "horizon"],
  },
  {
    slug: "verification", title: "Proving a numerical calculation",
    summary: "My MEng research on Nektar++. Follow a number from a mathematical definition, through compiled instructions, into the next calculation.",
    introduction: "When a flow simulation needs the slope of a curve, another routine may have to supply the curve's value first. A proof about the slope is of little use if the first routine wrote its answer over an input the second still needs. Even with the right numbers in memory, the calculated slope can be too large by a third.",
    route: ["Start with ", ["trust", "the straight line"], ". The ", ["contracts", "contracts essay"], " follows the memory and control flow; the next two follow errors. The final ", ["quadrature", "heat experiment"], " stands on its own as an example of a test that cannot distinguish two different algorithms. The research is ongoing, and the articles distinguish checked proofs from calculations on paper."],
    entries: ["trust", "contracts", "certificates", "recurrence", "quadrature"],
  },
  {
    slug: "measurements", title: "What the measurements leave out",
    summary: "An aircraft performance map, a wind tunnel, ten satellite positions and a network of replies. Which conclusions survive a second look at the observations?",
    introduction: "The flight map and the wind tunnel report both gave me numbers I could plot to far more precision than I could defend. In one I had mixed up operating conditions. In the other I had subtracted two estimates without establishing that they shared a reference.",
    route: ["The ", ["shape", "orbit"], " and ", ["thermometer", "network"], " studies both reduce a complicated observation to a simpler one. Keeping only directions cost my orbit fit the information I wanted. On the network, one count preserves all the information about temperature at equilibrium, yet loses a useful way to check the model itself."],
    entries: ["flight", "gauge", "shape", "thermometer"],
  },
  {
    slug: "numerics", title: "Tests for a simulation",
    summary: "A motion forbidden by symmetry, a sum read backwards, a pattern in rounding errors. Small experiments for finding out what a program actually computes.",
    introduction: "Before refining the grid or buying more computing time, it helps to have a prediction the code can't talk us out of. Two equally kicked masses should move together. Shuffling a list of weighted samples should leave the integral alone. A temperature made from two sine waves should excite just those two waves in a particular heat solver.",
    route: ["Start with ", ["springs", "two masses moving together"], ", then watch the same step calculated one mass at a time. The first three studies reconstruct old calculations. The last two are supporting notes on the ", ["precision", "precision needed to store a change in velocity"], " and the difference between ", ["stability", "eventual stability and a practical clearance limit"], "."],
    entries: ["springs", "bessel", "heat", "precision", "stability"],
  },
] satisfies Array<{ slug: "space" | "verification" | "measurements" | "numerics"; title: string; summary: string; introduction: string; route: (string | [Slug, string])[]; entries: Slug[] }>;

export const essays = Object.entries(shelves).map(([id, heading]) => ({
  id, heading,
  entries: notes.filter(n => "group" in n && n.group === id).map(n => n.slug),
})).filter(group => group.entries.length);
