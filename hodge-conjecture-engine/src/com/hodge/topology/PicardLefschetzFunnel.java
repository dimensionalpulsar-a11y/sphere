package com.hodge.topology;

import com.hodge.math.Rational;
import com.hodge.math.MatrixQ;
import java.util.ArrayList;
import java.util.List;

/**
 * Models the Degenerating Family and the Picard-Lefschetz Monodromy at the Toroidal Throat.
 *
 * This directly implements the geometric intuition of the nested spheres with the central
 * toroidal funnel (as seen in the glass sculpture):
 *
 * In a Lefschetz pencil of projective varieties {X_t}, the central fiber t=0 corresponds
 * to the throat pinch of the catenoid/funnel. An n-sphere delta (the "vanishing cycle")
 * contracts to a point at the center of the nested spheres.
 *
 * Around this vortex loop, the monodromy operator T acts via the Picard-Lefschetz formula:
 *    T(gamma) = gamma + (-1)^{(n+1)(n+2)/2} * (gamma . delta) * delta
 *
 * By Deligne's Invariant Cycle Theorem and the Clemens-Schmid exact sequence,
 * the cohomology classes invariant under this vortex monodromy (Ker(T - I))
 * form the natural ambient space containing candidate Hodge cycles!
 */
public final class PicardLefschetzFunnel {
    private final String name;
    private final int complexDimension; // n
    private final int middleBetti; // dim of middle homology H_n
    private final Rational[][] intersectionMatrix; // (gamma_i . gamma_j)
    private final Rational[] vanishingCycle; // delta in H_n basis

    public PicardLefschetzFunnel(String name, int dimension, Rational[][] intersectionMatrix, Rational[] vanishingCycle) {
        this.name = name;
        this.complexDimension = dimension;
        this.middleBetti = vanishingCycle.length;
        this.intersectionMatrix = intersectionMatrix;
        this.vanishingCycle = vanishingCycle;
    }

    public static PicardLefschetzFunnel createToroidalThroatModel(int dimension, int middleBetti) {
        // Construct canonical symplectic or symmetric intersection pairing
        Rational[][] intersection = new Rational[middleBetti][middleBetti];
        boolean isSymplectic = (dimension % 2 != 0);

        for (int i = 0; i < middleBetti; i++) {
            for (int j = 0; j < middleBetti; j++) {
                if (i == j) {
                    // Self-intersection of sphere S^n
                    // For even n: self-int is (-1)^{n/2} * 2; for odd n: 0
                    if (isSymplectic) {
                        intersection[i][j] = Rational.ZERO;
                    } else {
                        long sign = ((dimension / 2) % 2 == 0) ? 2 : -2;
                        intersection[i][j] = Rational.of(sign);
                    }
                } else if (Math.abs(i - j) == 1) {
                    intersection[i][j] = isSymplectic && i > j ? Rational.MINUS_ONE : Rational.ONE;
                } else {
                    intersection[i][j] = Rational.ZERO;
                }
            }
        }

        Rational[] delta = new Rational[middleBetti];
        for (int i = 0; i < middleBetti; i++) {
            delta[i] = (i == 0) ? Rational.ONE : Rational.ZERO;
        }

        return new PicardLefschetzFunnel("Toroidal Throat Funnel (Degenerating Family)", dimension, intersection, delta);
    }

    /**
     * Compute intersection pairing (gamma . delta).
     */
    public Rational intersectionWithVanishingCycle(Rational[] gamma) {
        Rational sum = Rational.ZERO;
        for (int i = 0; i < middleBetti; i++) {
            if (gamma[i].isZero()) continue;
            for (int j = 0; j < middleBetti; j++) {
                if (vanishingCycle[j].isZero()) continue;
                Rational term = gamma[i].multiply(vanishingCycle[j]).multiply(intersectionMatrix[i][j]);
                sum = sum.add(term);
            }
        }
        return sum;
    }

    /**
     * Compute the Picard-Lefschetz Monodromy transformation T(gamma):
     *   T(gamma) = gamma + eps * (gamma . delta) * delta
     * where eps = (-1)^{(n+1)(n+2)/2}
     */
    public Rational[] applyMonodromy(Rational[] gamma) {
        long exponent = (long)(complexDimension + 1) * (complexDimension + 2) / 2;
        Rational sign = (exponent % 2 == 0) ? Rational.ONE : Rational.MINUS_ONE;

        Rational pairing = intersectionWithVanishingCycle(gamma);
        Rational factor = sign.multiply(pairing);

        Rational[] tGamma = new Rational[middleBetti];
        for (int i = 0; i < middleBetti; i++) {
            tGamma[i] = gamma[i].add(factor.multiply(vanishingCycle[i]));
        }
        return tGamma;
    }

    /**
     * Matrix representation of the Monodromy operator T.
     */
    public MatrixQ getMonodromyMatrix() {
        MatrixQ T = new MatrixQ(middleBetti, middleBetti);
        for (int j = 0; j < middleBetti; j++) {
            Rational[] e_j = new Rational[middleBetti];
            for (int k = 0; k < middleBetti; k++) e_j[k] = (k == j) ? Rational.ONE : Rational.ZERO;
            Rational[] col = applyMonodromy(e_j);
            for (int i = 0; i < middleBetti; i++) {
                T.set(i, j, col[i]);
            }
        }
        return T;
    }

    /**
     * Compute basis of Invariant Cycles under Monodromy around the funnel throat:
     *   Ker(T - I) = { gamma in H_n | gamma . delta = 0 }
     */
    public List<Rational[]> computeInvariantCyclesBasis() {
        List<Rational[]> invariants = new ArrayList<>();
        MatrixQ T = getMonodromyMatrix();
        MatrixQ TminusI = new MatrixQ(middleBetti, middleBetti);

        for (int i = 0; i < middleBetti; i++) {
            for (int j = 0; j < middleBetti; j++) {
                Rational val = T.get(i, j);
                if (i == j) val = val.subtract(Rational.ONE);
                TminusI.set(i, j, val);
            }
        }

        // Test standard basis vectors
        for (int j = 0; j < middleBetti; j++) {
            Rational[] e = new Rational[middleBetti];
            for (int k = 0; k < middleBetti; k++) e[k] = (k == j) ? Rational.ONE : Rational.ZERO;
            Rational[] Te = applyMonodromy(e);

            boolean isInv = true;
            for (int k = 0; k < middleBetti; k++) {
                if (!Te[k].equals(e[k])) {
                    isInv = false;
                    break;
                }
            }
            if (isInv) invariants.add(e);
        }

        return invariants;
    }

    public String getName() { return name; }
    public int getComplexDimension() { return complexDimension; }
    public int getMiddleBetti() { return middleBetti; }
}
