package com.hodge.model;

import com.hodge.math.Rational;
import java.util.Arrays;

/**
 * Represents an algebraic cycle Z of codimension p on X, as a formal rational linear combination:
 *   Z = sum_i c_i V_i,  c_i in Q
 *
 * Each cycle induces a fundamental cohomology class [Z] in H^{2p}(X, Q) cap H^{p,p}(X).
 */
public final class AlgebraicCycle {
    private final String name;
    private final int codimension; // p
    private final Rational[] cohomologyCoordinates; // Coordinates in basis of H^{2p}(X, Q)
    private final Rational selfIntersection;

    public AlgebraicCycle(String name, int codimension, Rational[] cohomologyCoordinates, Rational selfIntersection) {
        this.name = name;
        this.codimension = codimension;
        this.cohomologyCoordinates = Arrays.copyOf(cohomologyCoordinates, cohomologyCoordinates.length);
        this.selfIntersection = selfIntersection;
    }

    public static AlgebraicCycle of(String name, int codimension, long[] coords, long selfInt) {
        Rational[] rc = new Rational[coords.length];
        for (int i = 0; i < coords.length; i++) {
            rc[i] = Rational.of(coords[i]);
        }
        return new AlgebraicCycle(name, codimension, rc, Rational.of(selfInt));
    }

    public String getName() { return name; }
    public int getCodimension() { return codimension; }
    public Rational[] getCohomologyCoordinates() { return Arrays.copyOf(cohomologyCoordinates, cohomologyCoordinates.length); }
    public Rational getSelfIntersection() { return selfIntersection; }

    @Override
    public String toString() {
        return String.format("Cycle '%s' [codim=%d, coords=%s, selfInt=%s]",
            name, codimension, Arrays.toString(cohomologyCoordinates), selfIntersection);
    }
}
