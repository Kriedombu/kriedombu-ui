/** 정렬 머리를 누르면 갈 방향 — react-aria와 같다(같은 열이면 뒤집고, 새 열이면 오름) */
export const nextSort = (sort, column) => ({
    column,
    direction: sort?.column === column && sort.direction === "ascending"
        ? "descending"
        : "ascending",
});
