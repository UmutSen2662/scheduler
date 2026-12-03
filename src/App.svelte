<script>
    import DataList from "./components/DataList.svelte";
    import Header from "./components/Header/Header.svelte";
    import ExamList from "./components/Exams/ExamList.svelte";
    import Schedule from "./components/Schedule/Schedule.svelte";
</script>

<main>
    <Header />
    <Schedule />
    <ExamList />
    <DataList />
    <a href="https://github.com/UmutSen2662/scheduler" target="_blank">Github Page</a>
</main>

<style>
    main {
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        min-height: 100vh;
        min-height: 100dvh;
    }

    a {
        margin: 1.2rem;
        margin-top: auto;
        margin-left: auto;
        padding-top: 1.2rem;
        text-align: end;
    }
</style>
