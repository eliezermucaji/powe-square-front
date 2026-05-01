function colisao(cord1, cord2) {
    const d2 = (cord1.x-cord2.x)*(cord1.x-cord2.x) + (cord1.y-cord2.y)*(cord1.y-cord2.y);

    return d2 < 250;
} 