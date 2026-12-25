---
title: Accuracy is the wrong headline
description: What 86.9% does and doesn’t tell you about a model that screens babies’ eyes.
topic: ROP Detection
draft: true
---
My retinopathy of prematurity model scores 86.9% accuracy on its test set. That number sounds good, and it is the least useful one I have.

Retinopathy of prematurity affects the retinas of babies born early. Caught in time, it can be treated. Missed, it can cost a child their sight. So the two ways of being wrong are nowhere near equal.

## Two numbers that matter more

**Sensitivity** asks: of the babies who have it, how many did the model catch? Mine catches 77.2%. **Specificity** asks: of the babies who don’t, how many did it correctly leave alone? That one is 87.5%.

Turn the first number around and it reads differently. Out of every hundred affected babies, about twenty-three would be missed.

[figure:screening]

## Why accuracy hides this

When a condition is uncommon, most images are healthy, and accuracy mostly measures how you do on those. Drag the slider down to 6 in 100. A program that says “healthy” every single time would score 94% there, and it would never find anyone.

## What I’d change first

The threshold. The model outputs a score, and where you draw the line is a choice, not a fact about the network. For screening, I would rather send more healthy babies to a specialist than miss more sick ones. The ROC-AUC of 0.874 says there is room to make that trade.
