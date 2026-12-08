-- Test commit: checking Git connection
-- 1. Actions for Weekly Prediction Results 

GO

create or alter procedure ProcUpdateGameScores
(
    @gameID int, @homeTeamScore int, @awayTeamScore int
)
AS
begin
    UPDATE Game
    SET HomeScore = @homeTeamScore,
        AwayScore = @awayTeamScore,
        WinnerTeamID = case
            when @homeTeamScore > @awayTeamScore then HomeTeamID
            when @awayTeamScore > @homeTeamScore then AwayTeamID
            else null
        end
    WHERE GameID = @gameID;
END;
/*
EXEC ProcUpdateGameScores @gameID = 1, @homeTeamScore = 24, @awayTeamScore = 38;
*/

GO

-- ScheduleGame
create or alter procedure procScheduleGame
(
    @homeTeamID int, @awayTeamID int, @gameDate date, @gameStartTime time,
    @stadiumID int, @gameID int output, @message nvarchar(255) output
)
AS
begin
    declare @weekID int;

    if @homeTeamID = @awayTeamID
    begin
        set @message = 'A team cannot play itself.';
        return;
    end;

    -- find the week this game falls in (weeks start on WeekStartDate and last 7 days)
    select @weekID = WeeklyGamesOfInterestID
    from WeeklyGamesOfInterest
    where @gameDate >= WeekStartDate and @gameDate < dateadd(day, 7, WeekStartDate);

    -- no week yet: create one starting on the Monday of the game's week
    if @weekID is null
    begin
        insert into WeeklyGamesOfInterest (WeekStartDate)
        values (dateadd(day, -((datepart(weekday, @gameDate) + @@datefirst - 2) % 7), @gameDate));
        set @weekID = SCOPE_IDENTITY();
    end;

    insert into Game (GameDate, GameTime, HomeTeamID, AwayTeamID, StadiumID, WeeklyGamesOfInterestID)
    values (@gameDate, @gameStartTime, @homeTeamID, @awayTeamID, @stadiumID, @weekID);

    set @gameID = SCOPE_IDENTITY();
    set @message = 'Game scheduled successfully.';
END;
/*
declare @gameID int, @message nvarchar(255);
EXEC procScheduleGame @homeTeamID = 1, @awayTeamID = 2, @gameDate = '2026-12-12',
    @gameStartTime = '12:00', @stadiumID = 1, @gameID = @gameID output, @message = @message output;
select @gameID, @message;
*/

GO

Delete 