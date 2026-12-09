package main

import (
	"cmp"
	"fmt"
	"maps"
	"slices"
	"strconv"

	"aoc/internal/parse-input"
	"aoc/internal/timing"
)

func buildOccurrenceMap(input []string) map[string]int {
	counts := map[string]int{}
	for _, value := range input {
		counts[value]++
	}
	return counts
}

func calculate(counts map[string]int, descending bool) int64 {
	ids := slices.Collect(maps.Keys(counts))
	slices.SortFunc(ids, func(x, y string) int {
		if counts[x] == counts[y] {
			return cmp.Compare(x, y)
		}
		if descending {
			return cmp.Compare(counts[y], counts[x])
		}
		return cmp.Compare(counts[x], counts[y])
	})

	result := int64(1)
	for _, id := range ids[:min(3, len(ids))] {
		value, _ := strconv.ParseInt(id, 10, 64)
		result *= value
	}
	return result
}

func part1(counts map[string]int) int64 {
	// Identify the 3 most common IDs in the list, then multiply them together.
	return calculate(counts, true)
}

func part2(counts map[string]int) int64 {
	// Identify the 3 least common IDs in the list, then multiply them together.
	return calculate(counts, false)
}

func main() {
	timing.Timing("task", func() {
		var input []string
		var err error
		timing.Timing("parse-input", func() {
			input, err = parse.Lines("./input.txt")
		})
		if err != nil {
			panic(err)
		}

		var counts map[string]int
		timing.Timing("build-occurrence-map", func() {
			counts = buildOccurrenceMap(input)
		})

		timing.Timing("part 1", func() {
			fmt.Println("PART 1: ", part1(counts))
		})

		timing.Timing("part 2", func() {
			fmt.Println("PART 2: ", part2(counts))
		})
	})
}
