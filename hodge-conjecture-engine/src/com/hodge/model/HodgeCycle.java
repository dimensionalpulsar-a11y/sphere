package com.hodge.model;

import com.hodge.math.Rational;
import java.util.Arrays;

/**
 * A Hodge Cycle alpha of degree 2p on X:
 *   alpha in H^{2p}(X, Q) cap H^{p,p}(X)
 *
 * The Hodge Conjecture states that every such alpha is algebraic:
 *   alpha = [Z] = sum_i q_i [V_i],  q_i in Q.
 */
public final class HodgeCycle {
    private final String label;
    private final int p; // type (p,p), degree 2p
    private final Rational[] coordinates; // representation in H^{2p}(X, Q) basis
    private Rational[] algebraicDecomposition; // coefficients q_i when proven algebraic
    private boolean isAlgebraic;

    public HodgeCycle(String label, int p, Rational[] coordinates) {
        this.label = label;
        this.p = p;
        this.coordinates = Arrays.copyOf(coordinates, coordinates.length);
        this.isAlgebraic = false;
        this.algebraicDecomposition = null;
    }

    public static HodgeCycle of(String label, int p, long[] coords) {
        Rational[] rc = new Rational[coords.length];
        for (int i = 0; i < coords.length; i++) {
            rc[i] = Rational.of(coords[i]);
        }
        return new HodgeCycle(label, p, rc);
    }

    public String getLabel() { return label; }
    public int getP() { return p; }
    public Rational[] getCoordinates() { return Arrays.copyOf(coordinates, coordinates.length); }
    public boolean isAlgebraic() { return isAlgebraic; }
    public Rational[] getAlgebraicDecomposition() { return algebraicDecomposition; }

    public void setAlgebraicProof(Rational[] decomposition) {
        this.isAlgebraic = true;
        this.algebraicDecomposition = Arrays.copyOf(decomposition, decomposition.length);
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append(String.format("HodgeCycle '%s' [degree %d, (p,p)=(%d,%d), class=%s]",
            label, 2 * p, p, p, Arrays.toString(coordinates)));
        if (isAlgebraic) {
            sb.append(" -> PROVEN ALGEBRAIC: ").append(Arrays.toString(algebraicDecomposition));
        } else {
            sb.append(" -> OPEN / UNPROVEN");
        }
        return sb.toString();
    }
}
