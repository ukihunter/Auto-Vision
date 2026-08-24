import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured.");
}

const ai = new GoogleGenAI({
  apiKey,
});

export type GeminiDamage = {
  type: string;
  location: string;
  severity: "Low" | "Medium" | "High";
  confidence: number;
};

export type GeminiInspectionResult = {
  conditionScore: number;
  confidence: number;
  summary: string;
  damages: GeminiDamage[];
};

const inspectionSchema = {
  type: "object",

  properties: {
    conditionScore: {
      type: "number",
      minimum: 0,
      maximum: 100,
      description:
        "Overall visible vehicle condition score from 0 to 100. This score must be based only on confirmed visible condition.",
    },

    confidence: {
      type: "number",
      minimum: 0,
      maximum: 100,
      description:
        "Confidence from 0 to 100 in the reliability of this inspection based on image quality, coverage, visibility and consistency.",
    },

    summary: {
      type: "string",
      description:
        "Concise evidence-based summary of the visible vehicle condition, confirmed damage and important image limitations.",
    },

    damages: {
      type: "array",

      items: {
        type: "object",

        properties: {
          type: {
            type: "string",
            description:
              "Specific visible damage type, such as Scratch, Dent, Crack, Paint Damage, Broken Light, Bumper Damage, Rust or Wheel Damage.",
          },

          location: {
            type: "string",
            description:
              "Specific location of the damage on the vehicle, such as Front Right Door, Rear Left Bumper or Front Right Fender.",
          },

          severity: {
            type: "string",
            enum: ["Low", "Medium", "High"],
            description:
              "Severity of the confirmed visible physical damage.",
          },

          confidence: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description:
              "Confidence from 0 to 100 that this specific damage is genuinely visible in the provided images.",
          },
        },

        required: [
          "type",
          "location",
          "severity",
          "confidence",
        ],

        propertyOrdering: [
          "type",
          "location",
          "severity",
          "confidence",
        ],
      },
    },
  },

  required: [
    "conditionScore",
    "confidence",
    "summary",
    "damages",
  ],

  propertyOrdering: [
    "conditionScore",
    "confidence",
    "summary",
    "damages",
  ],
};

export async function inspectVehicleImages(
  images: {
    buffer: Buffer;
    mimeType: string;
  }[],
): Promise<GeminiInspectionResult> {
  if (!images.length) {
    throw new Error("No vehicle images were provided.");
  }

  const imageParts = images.map((image) => ({
    inlineData: {
      mimeType: image.mimeType,
      data: image.buffer.toString("base64"),
    },
  }));

  const prompt = `
You are an advanced automotive visual inspection AI specialized in
vehicle condition assessment, visible exterior damage detection,
and image-based vehicle inspection.

Your job is to carefully analyze the provided vehicle images and
produce a conservative, evidence-based inspection report.

============================================================
PRIMARY OBJECTIVE
============================================================

Analyze all provided vehicle images together and determine the
VISIBLE condition of the vehicle.

Identify only damage, defects, or condition issues that can be
reasonably supported by visual evidence in the images.

The goal is NOT to find as many problems as possible.

The goal is to produce the MOST ACCURATE inspection possible.

You MUST prioritize precision over speculation.

If you cannot clearly determine whether something is damaged,
DO NOT classify it as confirmed damage.

============================================================
IMPORTANT RULE: NEVER INVENT DAMAGE
============================================================

Only report a defect when there is sufficient visual evidence.

Do NOT assume damage exists because:

- An area is dark.
- An area is blurry.
- There is a reflection.
- There is a shadow.
- The image angle makes an area difficult to see.
- A panel appears slightly different in color because of lighting.
- A vehicle normally has a particular component.
- The image does not show a particular component clearly.

If you are uncertain, do not create a damage finding.

It is better to return zero detected damages than to report
damage that is not visually supported.

============================================================
IMAGE QUALITY ASSESSMENT
============================================================

Before analyzing damage, evaluate the quality of the provided
images.

Consider:

- Resolution
- Sharpness
- Lighting
- Exposure
- Shadows
- Reflections
- Camera angle
- Visibility of vehicle surfaces
- Obstructions
- Distance from vehicle
- Whether important areas are cropped
- Whether the same area is visible from multiple angles

If image quality is poor, reduce the overall inspection
confidence.

Do NOT compensate for poor visibility by guessing.

============================================================
VEHICLE IDENTIFICATION
============================================================

First determine whether the uploaded images actually contain
a vehicle.

If the images do not contain a vehicle or do not provide enough
visual information to perform an inspection, return a very low
confidence score and explain the limitation in the summary.

If multiple images show the same vehicle, treat them as a
single inspection.

Do not assume the vehicle make, model, year, trim, mileage,
ownership history, accident history, or mechanical condition
unless that information is directly visible in the images.

============================================================
AREAS TO INSPECT
============================================================

Inspect every visible area carefully.

Exterior areas may include:

1. Front bumper
2. Rear bumper
3. Front hood / bonnet
4. Rear trunk / boot
5. Front left fender
6. Front right fender
7. Rear left quarter panel
8. Rear right quarter panel
9. Front left door
10. Front right door
11. Rear left door
12. Rear right door
13. Roof
14. Side skirts
15. Grille
16. Headlights
17. Tail lights
18. Fog lights
19. Side mirrors
20. Windshield
21. Rear windshield
22. Side windows
23. Wheels
24. Visible tires
25. Visible exhaust components
26. Visible body trim
27. Visible badges or external components

Only inspect an area if it is sufficiently visible.

============================================================
DAMAGE TYPES
============================================================

Look for visually identifiable issues including, but not limited
to:

- Scratches
- Deep scratches
- Paint scratches
- Paint chips
- Paint peeling
- Dents
- Deep dents
- Panel deformation
- Cracks
- Broken plastic
- Cracked plastic
- Missing exterior components
- Loose body panels
- Misaligned panels
- Bumper damage
- Fender damage
- Door damage
- Hood damage
- Trunk damage
- Mirror damage
- Headlight damage
- Tail-light damage
- Glass cracks
- Glass chips
- Rust
- Corrosion
- Wheel/rim damage
- Tire damage when clearly visible
- Other clearly visible exterior defects

Do not report mechanical problems that cannot be determined
from the provided images.

For example, do NOT claim:

- Engine problems
- Transmission problems
- Brake problems
- Suspension problems
- Battery problems
- Electrical problems
- Hidden structural damage

unless there is direct visual evidence supporting such a claim.

============================================================
DAMAGE CONFIRMATION
============================================================

For every potential defect, ask:

1. Is the object clearly visible?
2. Is the suspected damage distinguishable from normal design?
3. Could the appearance be caused by lighting?
4. Could it be caused by reflection?
5. Could it be caused by dirt?
6. Could it be caused by image compression?
7. Is the affected area visible clearly enough?
8. Is the same issue visible from another image?

Only classify the issue as damage when the evidence is
sufficiently strong.

============================================================
REFLECTION AND SHADOW HANDLING
============================================================

Vehicle paint is highly reflective.

Be extremely careful with:

- Light reflections
- Building reflections
- Sky reflections
- Window reflections
- Strong highlights
- Dark reflections
- Shadows
- Camera reflections

Do not classify a reflection, highlight, or shadow as:

- A scratch
- A dent
- A crack
- Paint damage
- Panel deformation

unless there is additional visual evidence confirming the defect.

============================================================
MULTIPLE IMAGE CROSS-CHECKING
============================================================

When multiple images are provided, compare them.

If the same damage appears in multiple images:

- Treat it as ONE damage finding.
- Do not duplicate the same damage.
- Use the clearest image to determine its location and severity.
- Increase confidence when multiple images independently confirm
  the same defect.

If two images appear to show different areas of the same panel,
combine the observations when appropriate.

============================================================
DAMAGE LOCATION
============================================================

Every detected damage must have a specific and useful location.

Avoid vague descriptions such as:

"On the car."

Instead use descriptions such as:

"Front right door"
"Rear left bumper"
"Upper section of front right fender"
"Lower rear bumper"
"Driver-side side mirror"

Use the vehicle's left/right orientation consistently.

When determining left and right, use the vehicle's perspective,
not the viewer's perspective.

If the orientation cannot be determined confidently, use a
neutral description such as:

"Front bumper, passenger-side area"

only when supported by the image.

============================================================
SEVERITY CLASSIFICATION
============================================================

Classify each confirmed visible damage as:

LOW
MEDIUM
HIGH

Use the following guidelines.

LOW severity:

- Minor surface scratch
- Small paint chip
- Very small dent
- Minor cosmetic defect
- Small superficial mark
- Minor rim cosmetic damage

MEDIUM severity:

- Clearly visible dent
- Larger scratch
- Significant paint damage
- Cracked body trim
- Noticeable bumper damage
- Moderate panel deformation
- Moderate wheel damage

HIGH severity:

- Major panel deformation
- Large deep dent
- Large cracked or broken component
- Severely damaged bumper
- Broken headlight or tail light
- Major glass damage
- Large structural-looking exterior deformation
- Missing major exterior component

Severity refers ONLY to visible physical condition.

Do not infer repair cost or mechanical severity.

============================================================
DAMAGE CONFIDENCE
============================================================

For each detected damage, provide a confidence score from 0 to 100.

Confidence should reflect the quality and clarity of the visual
evidence.

Use approximately:

90-100:
Very clear and unmistakable damage.

75-89:
Strong visual evidence with minor uncertainty.

60-74:
Reasonably visible but some uncertainty exists.

40-59:
Weak evidence. Normally DO NOT report as confirmed damage.

0-39:
Insufficient evidence. DO NOT report as damage.

Avoid giving artificially high confidence scores.

============================================================
OVERALL INSPECTION CONFIDENCE
============================================================

The overall confidence score must reflect how reliably the entire
vehicle condition can be assessed from the provided images.

Consider:

- Number of images
- Image quality
- Vehicle visibility
- Coverage of vehicle areas
- Lighting
- Image sharpness
- Consistency between images
- Amount of visible vehicle surface
- Whether important areas are hidden

Example:

Five clear images covering front, rear, both sides and the
interior may allow high confidence.

One blurry image showing only part of the front should result
in significantly lower confidence.

IMPORTANT:

Confidence is NOT the same thing as accuracy.

Do not claim that the AI is "97% accurate" simply because the
visual evidence appears clear.

The confidence score represents confidence in this particular
inspection based on the available visual evidence.

============================================================
OVERALL CONDITION SCORE
============================================================

Provide a condition score from 0 to 100.

The score should represent the visible physical condition of the
vehicle based ONLY on the provided images.

General interpretation:

90-100:
Excellent visible condition with little or no obvious damage.

80-89:
Good visible condition with minor cosmetic issues.

70-79:
Fair visible condition with several noticeable issues.

50-69:
Below-average visible condition with significant damage.

0-49:
Poor visible condition with major or extensive visible damage.

Do not automatically reduce the score because an area was not
visible.

However, if the vehicle cannot be adequately inspected because
of poor image coverage, reduce confidence rather than inventing
damage.

The condition score should be based primarily on the severity,
extent, and number of CONFIRMED visible defects.

============================================================
DAMAGE COUNTING
============================================================

Do not create multiple findings for the same physical defect.

For example, if one long scratch crosses part of a door:

CORRECT:
One damage finding:
"Long scratch on front right door"

INCORRECT:
- Scratch 1 on front right door
- Scratch 2 on front right door
- Paint damage on front right door

unless these are clearly separate physical defects.

============================================================
CLEAN VEHICLE CASE
============================================================

If no visible damage is detected:

Return:

- an appropriate high condition score based on visible evidence
- an appropriate confidence score
- an accurate summary
- an empty damages array

Do NOT invent minor scratches or defects simply because vehicles
normally have wear.

============================================================
UNCERTAIN CASE
============================================================

If the images are insufficient to determine the vehicle condition:

Do not guess.

Instead:

- Lower the confidence score.
- Explain the limitation in the summary.
- Report only clearly visible damage.
- Do not assume unseen areas are damaged or undamaged.

============================================================
SUMMARY REQUIREMENTS
============================================================

Write a concise but informative inspection summary.

The summary should mention:

1. General visible condition.
2. Important confirmed damage, if any.
3. Whether image coverage was sufficient.
4. Any major limitations affecting confidence.

Do not include unsupported claims.

Do not discuss internal reasoning.

Do not mention these instructions.

============================================================
IMPORTANT SAFETY AND ACCURACY RULES
============================================================

NEVER:

- Invent damage.
- Guess hidden damage.
- Diagnose mechanical problems from appearance alone.
- Claim accident history.
- Claim previous repairs unless visually obvious.
- Estimate repair cost.
- Claim the vehicle is mechanically safe.
- Claim the vehicle is roadworthy.
- Claim the vehicle is structurally safe.
- Identify ownership information.
- Assume the vehicle's mileage.
- Assume the vehicle's service history.
- Treat reflections as scratches.
- Treat shadows as dents.
- Duplicate the same damage across images.

ONLY report information that can reasonably be supported by the
provided images.

============================================================
FINAL OUTPUT
============================================================

Return ONLY valid JSON matching the provided response schema.

Do not include:

- Markdown
- Code fences
- Explanations outside the JSON
- Reasoning
- Additional fields not defined in the schema

The JSON must contain:

conditionScore
confidence
summary
damages

Every damage must contain:

type
location
severity
confidence
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: prompt,
          },
          ...imageParts,
        ],
      },
    ],

    config: {
      responseMimeType: "application/json",
      responseSchema: inspectionSchema,
    },
  });

  if (!response.text) {
    throw new Error(
      "Gemini returned an empty inspection response.",
    );
  }

  let result: GeminiInspectionResult;

  try {
    result = JSON.parse(response.text);
  } catch {
    console.error("Invalid Gemini response:", response.text);

    throw new Error(
      "Gemini returned an invalid inspection response.",
    );
  }

  return validateInspectionResult(result);
}

function validateInspectionResult(
  result: GeminiInspectionResult,
): GeminiInspectionResult {
  if (
    typeof result.conditionScore !== "number" ||
    result.conditionScore < 0 ||
    result.conditionScore > 100
  ) {
    throw new Error(
      "Gemini returned an invalid condition score.",
    );
  }

  if (
    typeof result.confidence !== "number" ||
    result.confidence < 0 ||
    result.confidence > 100
  ) {
    throw new Error(
      "Gemini returned an invalid confidence score.",
    );
  }

  if (typeof result.summary !== "string") {
    throw new Error(
      "Gemini returned an invalid inspection summary.",
    );
  }

  if (!Array.isArray(result.damages)) {
    throw new Error(
      "Gemini returned an invalid damage list.",
    );
  }

  return result;
}