---
title: A state small enough to travel
description: Teaching a table to schedule trains, without the table outgrowing the railway.
topic: Tracktion
draft: true
---
Tabular Q-learning is about as simple as reinforcement learning gets. You keep a table. Each row is a situation, each column is something you could do, and each cell is how well that tends to work out.

The trouble starts when you decide what counts as a situation.

## The obvious choice explodes

For a railway, the natural answer is “where every train is”. It is also hopeless. If each stretch of track is either busy or free, every stretch you add doubles the number of rows.

[figure:states]

Most of those rows would never be visited, so the agent would learn nothing about them. And add one siding to the network and the whole table is the wrong shape.

## Look only at what’s nearby

In Tracktion, a train doesn’t see the network. It sees how congested the track around it is, and how important it is. That is the entire state.

The table now has a fixed size, whatever the railway looks like. Every train on every section fills in the same few rows, so learning adds up quickly. The policy can also move to another network without starting from scratch.

## What it costs

A local view is short-sighted. A train can’t see a jam forming ten sections ahead, so it can’t plan around one. I think that is a fair price for a policy that travels, but it is a price.
