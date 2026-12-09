package main

import (
	"fmt"
	"strings"
	"time"

	"aoc/internal/parse-input"
)

const order = "roygbv"

func step(from, to rune) int {
	fromIdx := strings.IndexRune(order, from)
	toIdx := strings.IndexRune(order, to)
	if fromIdx == -1 || toIdx == -1 {
		return 0
	}
	distance := (toIdx - fromIdx + len(order)) % len(order)
	if distance == 0 {
		distance = len(order)
	}
	return distance
}

func part1(input string) int {
	// Start at the 'r' waypoint, how far does the program take?
	currentWaypoint := 'r'
	distance := 0
	for _, j := range input {
		distance += step(currentWaypoint, j)
		currentWaypoint = j
	}
	return distance
}

func part2(input string) int {
	// Rearrange the program so that it will go the longest distance.
	// Do it greedy: arrange the instructions in descending step distance from 'r'.
	counts := map[rune]int{}
	for _, c := range input {
		counts[c]++
	}

	var instruction strings.Builder
	for _, c := range "rvbgyo" {
		instruction.WriteString(strings.Repeat(string(c), counts[c]))
	}
	return part1(instruction.String())
}

func part2Math(input string) int {
	// Sort by descending distance from 'r' (r,v,b,g,y,o): every step costs 6,
	// except a total shortfall of 6 - d, where d is the distance from 'r' to the
	// closest other char present (d = 6 if only 'r's, so no shortfall).
	closest := len(order)
	for _, char := range input {
		distance := strings.IndexRune(order, char)
		if distance > 0 && distance < closest {
			closest = distance
		}
	}
	return 6*len(input) - (len(order) - closest)
}

func main() {
	start := time.Now()

	parseStart := time.Now()
	input, err := parse.Lines("./input.txt")
	if err != nil {
		panic(err)
	}
	fmt.Printf("parse-input: %s\n", time.Since(parseStart))

	p1Start := time.Now()
	fmt.Println("PART 1: ", part1(input[0]))
	fmt.Printf("part 1: %s\n", time.Since(p1Start))

	p2Start := time.Now()
	fmt.Println("PART 2: ", part2(input[0]))
	fmt.Printf("part 2: %s\n", time.Since(p2Start))

	p2MathStart := time.Now()
	fmt.Println("PART 2 math: ", part2Math(input[0]))
	fmt.Printf("part 2 math: %s\n", time.Since(p2MathStart))

	fmt.Printf("task: %s\n", time.Since(start))
}
