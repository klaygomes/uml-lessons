# Discriminant Analysis and EM

Objective: after this, you can say what a latent variable and a mixture of Gaussians are; run one round of EM by hand; explain why EM never lowers the likelihood (a floor under it that the E step makes touch and the M step raises) and prove it; write soft k-means and its cost; say why all-or-nothing assignments lose the guarantee (\(L = G + \tau\)); explain why identical centres never separate; certify an EM run; and derive that under the LDA assumptions the Bayes optimal predictor is a halfspace.

## Sections

| Section | What happens |
|---|---|
| Guess softly | Ines’s all-or-nothing loop loses likelihood round after round |
| One round by hand | five messages, soft against hard |
| The loop has a name | EM, latent variable, mixture, E step, M step, \(F\), soft k-means |
| Run both loops | first lab |
| Why soft never goes downhill | \(G\), lemma, theorem, identical centres |
| Where Ines’s loop fell | rounding tax |
| Fix the bug | second lab: certify a loop |
| Recap and the next bug | 20,000 words, mostly noise |
| Still hungry? | certificate in code, discriminant analysis, misconceptions, concept check, problem |

## Key words

message, length score, junk / keep, archive, kind, share \(c_y\), vote \(Q_{i,y}\), soft assignment, hard assignment, E step, M step, EM, soft k-means, floor \(G\), rounding tax \(\tau\), gain \(\gamma\), capitals score, link score, covariance matrix, LDA.

## Numbers

| Where | Numbers |
|---|---|
| Her first archive (seed 4: 140 scores around 1, 60 around 4; start 0 and 0.5, shares one half) | soft: \(-711.7\) to \(-364.0\), centres 1.18 and 3.98, shares 0.72 and 0.28; hard: \(-422.2\), \(-423.2\), \(-424.3\), \(-426.5\), settling at \(-433.7\), centres \(-1.10\) and 2.04, shares 0.02 and 0.98; falls in rounds 2 to 9 |
| Five messages 0, 1.45, 2, 2.55, 4 (start 1 and 3) | \(L = -8.459\); soft: centres 1.12 and 2.88, \(L = -8.416\); hard: 1.15 and 3.275, shares 0.6 and 0.4, \(L = -8.487\); tax 1.304, gain 0.210, floor after \(-9.553\) |
| Five messages, floor | \(G = -8.459\) with soft votes, \(-9.763\) with all-or-nothing votes |
| One message at 2.5, shares 0.7 and 0.3, centres 1 and 4 | floor \(-2.401\), tax 0.357, \(L = -2.044\) |
| Round two of the hard loop on her first archive | \(L = -422.15\), tax 22.37, gain 0.17, promise \(-444.35\), actual \(-423.21\) |
| 200 archives (seeds 0 to 199), 40 rounds | hard loop falls on 133, soft on 0 |
| Certificate (seeds 0 to 39) | soft and exact pass from \(T = 19\); soft and half-way from \(T = 37\); centres only fits 15.5 worse; hard falls on 22 and fits 104.97 worse |
| LDA clouds \((1, 1)\), \((3, 2)\), covariance 0.5 | \(w = (2, 0)\), \(b = -4\), log ratio 2 at the junk centre, density 0.184 at a centre |

## Answers

- Halfway message: half a vote to each. Ines’s tie rule gives it to kind 1.
- First lab: about 2 in 3. Second lab’s prediction: none of the 40 (a measurement, not a guarantee).
- Second lab: exact posterior with the exact refit and \(T = 19\) (or 20) on the first case.
- Link score weight: none.
- Concept check and Problem 1: answered in folds on the page.

## Misconceptions

1. “EM finds the maximum likelihood estimate.” It only never goes downhill.
2. “A hard assignment is a cheaper soft one.” Its floor doesn’t touch the likelihood.
3. “LDA weighs each score by how far apart its averages are.” The weights are \(\Sigma^{-1}(\mu_1 - \mu_0)\).

## Next bug

The word filter went out with 20,000 dictionary words, most of them noise. Lesson 25: feature selection and generation.

## Assumptions and choices

- The archives are synthetic. Scores are shifted length scores, so some are negative.
- The floor, the rounding tax, the five-message example, the certificate and its thresholds (40 rounds, 0.01, 1) are this lesson’s own. The certificate is about the log-likelihood, not about reaching the best parameters.
- The M step is assumed to have a maximizer for any fixed votes. With free widths the mixture likelihood has no ceiling.
- Problem 1 needs every \(\nu_y > 0\) for the maximum to be attained.
- Exact arithmetic is assumed for identical centres; floating point can break the tie, and on which archives depends on how the arithmetic rounds.

## Sources

- A. P. Dempster, N. M. Laird and D. B. Rubin, “Maximum likelihood from incomplete data via the EM algorithm”, Journal of the Royal Statistical Society, Series B, 39(1), 1977.
- The second lab’s drawing adapts the Reversible Detour study of the iwrzwr visual archive (MIT), Copyright (c) 2026 Kagan Yaldizkaya.
