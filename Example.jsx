import React from "react";
import reception from "./figures/slide9.png";
import library from "./figures/slide20.png";
import login from "./figures/slide15.png";
import sequence from "./figures/slide19.png";
import accounts from "./figures/slide27.png";
import order from "./figures/slide42.png";

const examples = {
  drawU: [reception, "Medical receptionist use cases", "SRA_09 · slide 9"],
  library: [library, "Library system use cases", "SRA_05 · slide 20"],
  drawA: [login, "Login activity diagram", "SRA_09 · slide 15"],
  drawS: [sequence, "Login sequence diagram", "SRA_09 · slide 19"],
  drawC: [accounts, "Bank account class diagram", "SRA_09 · slide 27"],
  drawT: [order, "State diagram from Initiated to Done", "SRA_09 · slide 42"],
};
const matches = new Set([
  "26F-4b",
  "DIA-6",
  "DIA-8",
  "DIA-16",
  "DIA-17",
  "DIA-18",
]);
export function answerTitle(x) {
  if (x.kind === "Diagram")
    return matches.has(x.id)
      ? "Worked lecture example"
      : "Related example from the lecture";
  return (
    x.solution ||
    (!x.ref
      ? "Not covered in the supplied lectures"
      : ["verify", "models", "reuseOnly"].includes(x.topic)
        ? "What the slides cover"
        : "Model answer")
  );
}
export function Example({ question }) {
  const [image, label, ref] =
    examples[question.id === "DIA-6" ? "library" : question.topic];
  const src = image.src || image;
  return (
    <figure>
      <figcaption>
        {label} · {ref}
      </figcaption>
      {!matches.has(question.id) && (
        <p>
          Use this example to check your notation. The slides do not give a
          worked solution for this exact scenario.
        </p>
      )}
      <div className="figure-view">
        <img src={src} alt={label} />
      </div>
    </figure>
  );
}
