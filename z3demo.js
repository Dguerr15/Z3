import { init } from 'z3-solver';

const { Context } = await init();
const { Solver, Int, Distinct, Or, And, Not } = new Context("main"); 

// 1 Pet Puzzle
const solver = new Solver();

const B = Int.const('B'); 
const M = Int.const('M'); 
const C = Int.const('C'); 
const S = Int.const('S'); 

// Pet values
const cat = 1;
const dog = 2;
const bird = 3;
const fish = 4;

// All variables must be distinct pets
solver.add(Distinct(B, M, C, S)); 

// Domain Constraints: B, M, C, S must be one of 1, 2, 3, 4
solver.add(Or(B.eq(cat), B.eq(dog), B.eq(bird), B.eq(fish))); 
solver.add(Or(M.eq(cat), M.eq(dog), M.eq(bird), M.eq(fish)));
solver.add(Or(C.eq(cat), C.eq(dog), C.eq(bird), C.eq(fish)));
solver.add(Or(S.eq(cat), S.eq(dog), S.eq(bird), S.eq(fish)));


// Clue 1: Bob has Dog
solver.add(B.eq(dog));

// Clue 2: Sue has Bird
solver.add(S.eq(bird));

// Clue 3: Mary does NOT have Fish
solver.add(M.neq(fish));

if (await solver.check() === "sat") {
    let model = solver.model();

    const bobPet = parseInt(model.eval(B).value());
    const maryPet = parseInt(model.eval(M).value());
    const cathyPet = parseInt(model.eval(C).value());
    const suePet = parseInt(model.eval(S).value());

    const petMap = {
        1: 'Cat',
        2: 'Dog',
        3: 'Bird',
        4: 'Fish'
    };
    console.log("--- SOLVING THE PET LOGIC PUZZLE ---");
    console.log("sat. Found the solution:");
    console.log(`Bob's Pet: ${petMap[bobPet]}`);
    console.log(`Mary's Pet: ${petMap[maryPet]}`);
    console.log(`Cathy's Pet: ${petMap[cathyPet]}`);
    console.log(`Sue's Pet: ${petMap[suePet]}`);
    console.log("\n");

} else {
    console.log("unsat. Could not find a valid solution for the logic puzzle.");
}


// 2 Tile Game World
solver.reset();

// Define the boundaries of the fence
const xLeft = 5;
const xRight = 10;
const yTop = 15;
const yBottom = 25;

async function findAllSolutionsAndSample(problemName, xVar, yVar, solver) {
    const allValidLocations = [];
    let status;

    while (true) {
        status = await solver.check();
        if (status !== 'sat') {
            break;
        }
        
        let model = solver.model();
        
        // Get the solution Z3 found
        const foundX = parseInt(model.eval(xVar).value());
        const foundY = parseInt(model.eval(yVar).value());
        
        // Add the new valid location to our list
        allValidLocations.push({x: foundX, y: foundY});

        // Add a constraint that prohibits this exact (X, Y) pair from being picked again.
        // Constraint: NOT (xVar = foundX AND yVar = foundY)
        const excludeCurrent = Not(And(xVar.eq(foundX), yVar.eq(foundY)));
        solver.add(excludeCurrent);
    }
    
    // Randomly pick one of the generated locations
    console.log(`--- ${problemName} ---`);
    console.log(`Search complete! Found ${allValidLocations.length} total valid locations.`);

    if (allValidLocations.length > 0) {
        const randomIndex = Math.floor(Math.random() * allValidLocations.length);
        const randomLocation = allValidLocations[randomIndex];
        
        console.log(`Random X , Y: ${randomLocation.x}, ${randomLocation.y}`);
    } else {
        console.log("No valid locations were found to sample from.");
    }
    
    // Clear the solver for the next problem
    solver.reset();
}


// 3 random cow
let cowX = Int.const('cowX');
let cowY = Int.const('cowY');

// Constraint: Must be strictly inside the fence
const insideX = And(cowX.gt(xLeft), cowX.lt(xRight));
const insideY = And(cowY.gt(yTop), cowY.lt(yBottom));

solver.add(insideX);
solver.add(insideY);

await findAllSolutionsAndSample("COW: INSIDE FENCE", cowX, cowY, solver);


// 4 random decorations

let decorX = Int.const('decorX');
let decorY = Int.const('decorY');

// On Top Side:
const onTopSide = And(
    decorX.ge(xLeft), 
    decorX.le(xRight), 
    decorY.eq(yTop) 
);

// On Left Side:
const onLeftSide = And(
    decorY.ge(yTop), 
    decorY.le(yBottom), 
    decorX.eq(xLeft) 
);

// Either top or left
solver.add(Or(onTopSide, onLeftSide));

await findAllSolutionsAndSample("DECORATION: ON FENCE", decorX, decorY, solver);


// 5 random tree

let treeX = Int.const('treeX');
let treeY = Int.const('treeY');


// Define the entire fence area
const fencedArea = And(
    treeX.ge(xLeft), 
    treeX.le(xRight), 
    treeY.ge(yTop), 
    treeY.le(yBottom)
);

// Being outside is just the not inside
const outsideFence = Not(fencedArea);

// Restrictions 
const treeMinX = treeX.ge(8);
const treeMinY = treeY.ge(20);

// FIX FOR INFINITE LOOP: Arbitrary Maximum Bounds
// Setting an arbitrary upper limit to ensure the search range is finite
const treeMaxX = treeX.le(30); 
const treeMaxY = treeY.le(30); 

// outside and restrictions (including the new max bounds)
solver.add(And(outsideFence, treeMinX, treeMinY, treeMaxX, treeMaxY));

await findAllSolutionsAndSample("TREE: OUTSIDE FENCE (Arbitrarily limited to 30x30)", treeX, treeY, solver);