/**
 * Functional Programming Utilities for RCA
 * Using pure functions, immutability, and composition
 */

import * as R from 'ramda';

// Pure function composition utilities
export const pipe = <T>(...fns: Array<(arg: T) => T>) =>
  (value: T): T => fns.reduce((acc, fn) => fn(acc), value);

export const compose = <T>(...fns: Array<(arg: T) => T>) =>
  (value: T): T => fns.reduceRight((acc, fn) => fn(acc), value);

// Maybe monad for safer null handling
export type Maybe<T> = Some<T> | None;

interface Some<T> {
  readonly _tag: 'Some';
  readonly value: T;
}

interface None {
  readonly _tag: 'None';
}

export const some = <T>(value: T): Maybe<T> => ({ _tag: 'Some', value });
export const none: Maybe<never> = { _tag: 'None' };

export const isSome = <T>(m: Maybe<T>): m is Some<T> => m._tag === 'Some';
export const isNone = <T>(m: Maybe<T>): m is None => m._tag === 'None';

export const map = <A, B>(fn: (a: A) => B) =>
  (m: Maybe<A>): Maybe<B> =>
    isSome(m) ? some(fn(m.value)) : none;

export const flatMap = <A, B>(fn: (a: A) => Maybe<B>) =>
  (m: Maybe<A>): Maybe<B> =>
    isSome(m) ? fn(m.value) : none;

export const getOrElse = <T>(defaultValue: T) =>
  (m: Maybe<T>): T =>
    isSome(m) ? m.value : defaultValue;

// Either monad for error handling
export type Either<L, R> = Left<L> | Right<R>;

interface Left<L> {
  readonly _tag: 'Left';
  readonly left: L;
}

interface Right<R> {
  readonly _tag: 'Right';
  readonly right: R;
}

export const left = <L, R = never>(value: L): Either<L, R> => ({ _tag: 'Left', left: value });
export const right = <R, L = never>(value: R): Either<L, R> => ({ _tag: 'Right', right: value });

export const isLeft = <L, R>(e: Either<L, R>): e is Left<L> => e._tag === 'Left';
export const isRight = <L, R>(e: Either<L, R>): e is Right<R> => e._tag === 'Right';

export const mapEither = <L, R, B>(fn: (r: R) => B) =>
  (e: Either<L, R>): Either<L, B> =>
    isRight(e) ? right(fn(e.right)) : e;

export const flatMapEither = <L, R, B>(fn: (r: R) => Either<L, B>) =>
  (e: Either<L, R>): Either<L, B> =>
    isRight(e) ? fn(e.right) : e;

export const fold = <L, R, B>(onLeft: (l: L) => B, onRight: (r: R) => B) =>
  (e: Either<L, R>): B =>
    isLeft(e) ? onLeft(e.left) : onRight(e.right);

// Utility functions for RCA
export const clamp = (min: number, max: number) =>
  (value: number): number =>
    Math.max(min, Math.min(max, value));

export const normalizeConfidence = clamp(0, 1);

export const calculateWeightedAverage = (
  values: number[],
  weights: number[]
): number => {
  if (values.length !== weights.length || values.length === 0) {
    return 0;
  }
  const totalWeight = R.sum(weights);
  if (totalWeight === 0) return 0;

  const weightedSum = R.zipWith(R.multiply, values, weights).reduce(R.add, 0);
  return weightedSum / totalWeight;
};

export const categorize = <T, K extends string>(
  keyFn: (item: T) => K
) => (items: T[]): Record<K, T[]> => {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    return {
      ...acc,
      [key]: [...(acc[key] || []), item]
    };
  }, {} as Record<K, T[]>);
};

// Statistical utilities
export const mean = (numbers: number[]): number =>
  numbers.length === 0 ? 0 : R.sum(numbers) / numbers.length;

export const median = (numbers: number[]): number => {
  if (numbers.length === 0) return 0;
  const sorted = R.sort((a, b) => a - b, numbers);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
};

export const standardDeviation = (numbers: number[]): number => {
  if (numbers.length === 0) return 0;
  const avg = mean(numbers);
  const squareDiffs = numbers.map(n => Math.pow(n - avg, 2));
  return Math.sqrt(mean(squareDiffs));
};

// Confidence calculation with Bayesian approach
export const bayesianConfidence = (
  priorConfidence: number,
  evidenceCount: number,
  totalPossibleEvidence: number
): number => {
  const evidenceRatio = evidenceCount / Math.max(totalPossibleEvidence, 1);
  const posterior = priorConfidence * evidenceRatio + (1 - priorConfidence) * (1 - evidenceRatio);
  return normalizeConfidence(posterior);
};

// Memoization for expensive computations
export const memoize = <Args extends unknown[], Result>(
  fn: (...args: Args) => Result
): ((...args: Args) => Result) => {
  const cache = new Map<string, Result>();

  return (...args: Args): Result => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

// Async utilities
export const asyncPipe = <T>(...fns: Array<(arg: T) => Promise<T>>) =>
  async (value: T): Promise<T> => {
    let result = value;
    for (const fn of fns) {
      result = await fn(result);
    }
    return result;
  };

export const tryCatch = <T, E = Error>(
  fn: () => T,
  onError: (e: unknown) => E
): Either<E, T> => {
  try {
    return right(fn());
  } catch (error) {
    return left(onError(error));
  }
};

export const asyncTryCatch = async <T, E = Error>(
  fn: () => Promise<T>,
  onError: (e: unknown) => E
): Promise<Either<E, T>> => {
  try {
    return right(await fn());
  } catch (error) {
    return left(onError(error));
  }
};
